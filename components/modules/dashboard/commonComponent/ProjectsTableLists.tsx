"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useDeleteProjectMutation } from "@/lib/api/projectsApi";
import { Project, GroupedProject as ProjectGroup, Team } from "@/types/projects/Projects";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";

import ProjectsTableHeader from "./projects-table/ProjectsTableHeader";
import ProjectGroupItem from "./projects-table/ProjectGroup";

// Specific interface for the table view row since it has slightly flat structure for team
export interface TableProject extends Omit<Project, 'team'> {
    team?: Team;
}

interface ProjectsTableProps {
    data: (Omit<ProjectGroup, 'projects'> & { projects: TableProject[] })[];
    hideActions?: boolean;
    hideTasks?: boolean;
}

const ProjectsTable: React.FC<ProjectsTableProps> = ({ data, hideActions, hideTasks }) => {
    const router = useRouter();
    const [expandedGroups, setExpandedGroups] = useState<string[]>(
        data.map((group) => group.status)
    );
    const [expandedProjects, setExpandedProjects] = useState<string[]>([]);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<{ id: string; name: string; icon: string | null } | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState<{ id: string; name: string } | null>(null);
    
    const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

    const handleProjectClick = (projectId: string, event: React.MouseEvent) => {
        const target = event.target as HTMLElement;
        if (target.closest('.task-toggle') || target.closest('.actions-menu')) {
            return;
        }
        router.push(`/project/${projectId}`);
    };

    const toggleGroup = (status: string) => {
        if (expandedGroups.includes(status)) {
            setExpandedGroups(expandedGroups.filter((s) => s !== status));
        } else {
            setExpandedGroups([...expandedGroups, status]);
        }
    };

    const toggleProjectTasks = (projectName: string, event: React.MouseEvent) => {
        event.stopPropagation();
        if (expandedProjects.includes(projectName)) {
            setExpandedProjects(expandedProjects.filter((p) => p !== projectName));
        } else {
            setExpandedProjects([...expandedProjects, projectName]);
        }
    };

    const handleCreateTask = (project: { id: string; name: string; icon: string | null }, event: React.MouseEvent) => {
        event.stopPropagation();
        setSelectedProject(project);
        setIsTaskModalOpen(true);
    };

    const handleDeleteProject = (id: string, name: string) => {
        setProjectToDelete({ id, name });
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!projectToDelete) return;

        try {
            await deleteProject(projectToDelete.id).unwrap();
            toast.success(`Project "${projectToDelete.name}" deleted successfully`);
            setIsDeleteModalOpen(false);
            setProjectToDelete(null);
        } catch (error) {
            console.error('Failed to delete project:', error);
            toast.error('Failed to delete project. Please try again.');
        }
    };

    const formatDate = (dateString: string | undefined) => {
        if (!dateString) return "---";
        return new Date(dateString).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="w-full overflow-x-auto">
            <div className="min-w-[1200px]">
                <ProjectsTableHeader hideActions={hideActions} />

                {/* Table Body */}
                {data?.map((group) => (
                    <ProjectGroupItem
                        key={group.statusId}
                        group={group}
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
                    />
                ))}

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
