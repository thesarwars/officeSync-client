/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useDeleteProjectMutation } from "@/lib/api/projectsApi";
import { Project, Team } from "@/types/projects/Projects";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";

import ProjectsTableHeader from "./projects-table/ProjectsTableHeader";
import ProjectGroup from "./projects-table/ProjectGroup";
import { useProjectData } from "../allProjects/ProjectDataContext";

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
}

const ProjectsTable = ({ 
    statuses, 
    sortBy, 
    sortOrder,
    priorityFilter, 
    hideActions, 
    hideTasks,
    isLoading,
    isMyView
}: ProjectsTableProps) => {
    console.log("🎨 [Render] ProjectsTable");
    const router = useRouter();
    const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
    const [expandedProjects, setExpandedProjects] = useState<string[]>([]);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<{ id: string; name: string; icon: string | null } | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState<{ id: string; name: string } | null>(null);
    const { removeProject, projectsByStatus } = useProjectData();
    
    const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

    const handleProjectClick = useCallback((projectId: string, event: React.MouseEvent) => {
        const target = event.target as HTMLElement;
        if (target.closest('.task-toggle') || target.closest('.actions-menu')) {
            return;
        }
        router.push(`/project/${projectId}`);
    }, [router]);

    const toggleGroup = useCallback((status: string) => {
        setExpandedGroups((prev) => 
            prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
        );
    }, []);

    const toggleProjectTasks = useCallback((projectName: string, event: React.MouseEvent) => {
        event.stopPropagation();
        setExpandedProjects((prev) => 
            prev.includes(projectName) ? prev.filter((p) => p !== projectName) : [...prev, projectName]
        );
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

    const confirmDelete = async () => {
        if (!projectToDelete) return;

        try {
            await deleteProject(projectToDelete?.id).unwrap();
            
            // Find which status this project belonged to and remove it from context
            Object.keys(projectsByStatus).forEach(statusId => {
                const belongsToStatus = projectsByStatus[statusId]?.data?.some(p => p.id === projectToDelete?.id);
                if (belongsToStatus) {
                    removeProject(projectToDelete?.id, statusId);
                }
            });

            toast.success(`Project "${projectToDelete?.name}" deleted successfully`);
            setIsDeleteModalOpen(false);
            setProjectToDelete(null);
        } catch (error) {
            console.error('Failed to delete project:', error);
            toast.error('Failed to delete project. Please try again.');
        }
    };

    const formatDate = useCallback((dateString: string | undefined) => {
        if (!dateString) return "---";
        return new Date(dateString).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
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
                            expandedGroups={expandedGroups}
                            toggleGroup={toggleGroup}
                            expandedProjects={expandedProjects}
                            toggleProjectTasks={toggleProjectTasks}
                            handleProjectClick={handleProjectClick}
                            handleCreateTask={handleCreateTask}
                            handleDeleteProject={handleDeleteProject}
                            formatDate={formatDate}
                            hideActions={hideActions}
                            hideTasks={hideTasks}
                            isMyView={isMyView}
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
                title="Delete Project"
                message={`Are you sure you want to delete "${projectToDelete?.name}"? This action cannot be undone and will remove all associated tasks and data.`}
                isLoading={isDeleting}
            />
        </div>
    );
};

export default ProjectsTable;
