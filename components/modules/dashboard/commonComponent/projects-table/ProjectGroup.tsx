"use client";
import React from "react";
import { FaCaretDown } from "react-icons/fa6";
import ProjectRow from "./ProjectRow";
import { TableProject } from "../ProjectsTableLists";

interface ProjectGroupProps {
    group: {
        status: string;
        statusId: string;
        statusColor: string;
        projects: TableProject[];
    };
    expandedGroups: string[];
    toggleGroup: (status: string) => void;
    expandedProjects: string[];
    toggleProjectTasks: (projectName: string, event: React.MouseEvent) => void;
    handleProjectClick: (projectId: string, event: React.MouseEvent) => void;
    handleCreateTask: (project: { id: string; name: string; icon: string | null }, event: React.MouseEvent) => void;
    handleDeleteProject: (id: string, name: string) => void;
    formatDate: (dateString: string | undefined) => string;
    hideActions?: boolean;
    hideTasks?: boolean;
}

const ProjectGroup: React.FC<ProjectGroupProps> = ({
    group,
    expandedGroups,
    toggleGroup,
    expandedProjects,
    toggleProjectTasks,
    handleProjectClick,
    handleCreateTask,
    handleDeleteProject,
    formatDate,
    hideActions,
    hideTasks,
}) => {
    const isHex = group?.statusColor?.startsWith("#");

    return (
        <div key={group?.statusId}>
            {/* Group Header */}
            <button
                onClick={() => toggleGroup(group?.status)}
                className={`w-full px-6 py-2 flex items-center gap-2 border-b border-gray-200 hover:opacity-80 transition-all text-left group`}
                style={isHex ? { backgroundColor: `${group?.statusColor}15` } : {}}
            >
                <FaCaretDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${
                        expandedGroups.includes(group?.status) ? "" : "-rotate-90"
                    }`}
                />
                <div
                    className={`w-3 h-3 rounded-full ${!isHex ? group?.statusColor : ""}`}
                    style={isHex ? { backgroundColor: group?.statusColor } : {}}
                />
                <span className="text-sm font-medium text-gray-950">{group?.status}</span>
            </button>

            {/* Project Rows */}
            {expandedGroups.includes(group?.status) &&
                group?.projects?.map((project, index) => (
                    <ProjectRow
                        key={project?.id}
                        project={project}
                        index={index}
                        onProjectClick={handleProjectClick}
                        onToggleTasks={toggleProjectTasks}
                        isExpanded={expandedProjects.includes(project?.name)}
                        onCreateTask={handleCreateTask}
                        formatDate={formatDate}
                        onDeleteProject={handleDeleteProject}
                        hideActions={hideActions}
                        hideTasks={hideTasks}
                    />
                ))}
        </div>
    );
};

export default ProjectGroup;
