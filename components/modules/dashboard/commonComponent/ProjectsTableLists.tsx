/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useDeleteProjectMutation, useRestoreProjectMutation } from "@/lib/api/projectsApi";
import { Project, Team } from "@/types/projects/Projects";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";

import ProjectsTableHeader from "./projects-table/ProjectsTableHeader";
import ProjectGroup from "./projects-table/ProjectGroup";
import { useProjectActions } from "../allProjects/ProjectDataContext";

// Specific interface for the table view row since it has slightly flat structure for team
export interface TableProject extends Omit<Project, 'team'> {
    team?: Team;
}

interface ProjectsTableProps {
    statuses: any[];
    sortBy?: string;
    sortOrder?: string;
    priorityFilter?: string;
    hideActions?: boolean;
    hideTasks?: boolean;
    isLoading?: boolean;
    isMyView?: boolean;
    deletedOnly?: boolean;
}

const ProjectsTable = ({
    statuses,
    sortBy,
    sortOrder,
    priorityFilter,
    hideActions,
    hideTasks,
    isLoading,
    isMyView,
    deletedOnly,
}: ProjectsTableProps) => {
   //console.log("🎨 [Render] ProjectsTable");
    const router = useRouter();

    // Use collapsedGroups instead of expandedGroups to allow default expansion without useEffect.
    const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
    const [expandedProjectIds, setExpandedProjectIds] = useState<Set<string>>(new Set());

    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<{ id: string; name: string; icon: string | null } | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState<{ id: string; name: string } | null>(null);

    // Use only the stable actions hook — NOT useProjectData() which subscribes to the
    // mutable data context and re-renders this table every time any group fetches data.
    const { removeProjectFromAllStatuses } = useProjectActions();
    const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();
    const [restoreProject] = useRestoreProjectMutation();

    const handleProjectClick = useCallback((projectId: string, event: React.MouseEvent) => {
        const target = event.target as HTMLElement;
        if (target.closest('.task-toggle') || target.closest('.actions-menu')) {
            return;
        }
        router.push(`/project/${projectId}`);
    }, [router]);

    const toggleGroup = useCallback((statusName: string) => {
        setCollapsedGroups((prev) => {
            const next = new Set(prev);
            if (next.has(statusName)) {
                next.delete(statusName);
            } else {
                next.add(statusName);
            }
            return next;
        });
    }, []);

    const toggleProjectTasks = useCallback((projectName: string, event: React.MouseEvent) => {
        event.stopPropagation();
        setExpandedProjectIds((prev) => {
            const next = new Set(prev);
            if (next.has(projectName)) {
                next.delete(projectName);
            } else {
                next.add(projectName);
            }
            return next;
        });
    }, []);

    const handleCreateTask = useCallback((project: { id: string; name: string; icon: string | null }, event: React.MouseEvent) => {
        event.stopPropagation();
        setSelectedProject(project);
        setIsTaskModalOpen(true);
    }, []);

    const handleDeleteProject = useCallback((id: string, name: string) => {
        setProjectToDelete({ id, name });
        setIsDeleteModalOpen(true);
    }, []);

    const handleRestoreProject = useCallback(async (id: string, name: string) => {
        try {
            await restoreProject(id).unwrap();
            toast.success(`Project "${name}" restored successfully`);
        } catch (error) {
            console.error('Failed to restore project:', error);
            toast.error('Failed to restore project. Please try again.');
        }
    }, [restoreProject]);

    const confirmDelete = async (deleteTasks?: boolean) => {
        if (!projectToDelete) return;

        try {
            await deleteProject({ id: projectToDelete.id, deleteTasks }).unwrap();

            // removeProjectFromAllStatuses iterates buckets internally — no need to
            // subscribe to projectsByStatus here, preventing table-wide re-renders.
            removeProjectFromAllStatuses(projectToDelete.id);

            toast.success(`Project "${projectToDelete?.name}" archived successfully`);
            setIsDeleteModalOpen(false);
            setProjectToDelete(null);
        } catch (error) {
            console.error('Failed to archive project:', error);
            toast.error('Failed to archive project. Please try again.');
        }
    };

    const formatDate = useCallback((dateString: string | undefined) => {
        if (!dateString) return "---";
        return new Date(dateString).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            timeZone: "UTC"
        });
    }, []);

    return (
        <div className="w-full overflow-x-auto">
            <div className="min-w-[1200px]">
                <ProjectsTableHeader hideActions={hideActions} />

                {/* Table Body */}
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white">
                        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-gray-500 font-medium">Fetching projects...</p>
                    </div>
                ) : (
                    statuses?.map((status) => (
                        <ProjectGroup
                            key={status?.id}
                            status={status}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                            priorityFilter={priorityFilter}
                            // Pass isExpanded as a boolean so memo can bail out when other groups toggle
                            // Pass isExpanded as a boolean so memo can bail out when other groups toggle
                            isExpanded={!collapsedGroups.has(status?.name)}
                            toggleGroup={toggleGroup}
                            expandedProjectIds={expandedProjectIds}
                            toggleProjectTasks={toggleProjectTasks}
                            handleProjectClick={handleProjectClick}
                            handleCreateTask={handleCreateTask}
                            handleDeleteProject={handleDeleteProject}
                            formatDate={formatDate}
                            hideActions={hideActions}
                            hideTasks={hideTasks}
                            isMyView={isMyView}
                            deletedOnly={deletedOnly}
                            handleRestoreProject={handleRestoreProject}
                        />
                    ))
                )}

                {/* Task Creation Modal */}
                <CreateNewTaskModalWithFewFields
                    isOpen={isTaskModalOpen}
                    onClose={() => setIsTaskModalOpen(false)}
                    projectId={selectedProject?.id}
                    projectName={selectedProject?.name}
                    projectIcon={selectedProject?.icon}
                />
            </div>

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Archive Project"
                message={`Are you sure you want to archive "${projectToDelete?.name}"? This action will archive the project and you can restore it later from Archive Projects.`}
                checkboxLabel="Also archive all tasks associated with this project"
                isLoading={isDeleting}
            />
        </div>
    );
};

export default ProjectsTable;
