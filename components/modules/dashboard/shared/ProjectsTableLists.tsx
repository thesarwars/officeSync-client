"use client";
import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import CalenderDateSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/CalenderDate";
import TeamsSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Teams";
import { FaCaretDown } from "react-icons/fa6";
import { GoArrowDown } from "react-icons/go";
import { LuPlus } from "react-icons/lu";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import {  Project, GroupedProject as ProjectGroup } from "@/types/projects/Projects";

// Specific interface for the table view row since it has slightly flat structure for team
interface TableProject extends Omit<Project, 'team'> {
    team: string;
}

interface ProjectsTableProps {
    data: (Omit<ProjectGroup, 'projects'> & { projects: TableProject[] })[];
}

const ProjectsTable: React.FC<ProjectsTableProps> = ({ data }) => {
    const router = useRouter();
    const [expandedGroups, setExpandedGroups] = useState<string[]>(
        data.map((group) => group.status)
    );
    const [expandedProjects, setExpandedProjects] = useState<string[]>([]);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<{ id: string; name: string; icon: string | null } | null>(null);

    const handleProjectClick = (projectId: string, event: React.MouseEvent) => {
        const target = event.target as HTMLElement;
        if (target.closest('.task-toggle')) {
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

    const formatDate = (dateString: string) => {
        if (!dateString) return "---";
        return new Date(dateString).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="w-full ">
            {/* Table Header */}
            <div className="grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center gap-1 text-sm font-medium text-gray-950 pl-6 cursor-pointer hover:text-blue-600 transition-colors">
                    Name
                    <GoArrowDown className="w-4 h-4" />
                </div>
                <div className="text-sm font-medium text-gray-950">Team</div>
                <div className="text-sm font-medium text-gray-950">Priority</div>
                <div className="text-sm font-medium text-gray-950">Leads</div>
                <div className="text-sm font-medium text-gray-950">Members</div>
                <div className="text-sm font-medium text-gray-950">Start Date</div>
                <div className="text-sm font-medium text-gray-950">End Date</div>
                <div className="text-sm font-medium text-gray-950">Status</div>
            </div>

            {/* Table Body */}
            {data.map((group) => {
                const isHex = group.statusColor.startsWith("#");
                return (
                    <div key={group.statusId}>
                        {/* Group Header */}
                        <button
                            onClick={() => toggleGroup(group.status)}
                            className={`w-full px-6 py-2 flex items-center gap-2 border-b border-gray-200 hover:opacity-80 transition-all text-left group`}
                            style={isHex ? { backgroundColor: `${group.statusColor}15` } : {}}
                        >
                            <FaCaretDown
                                className={`w-4 h-4 text-gray-500 transition-transform ${expandedGroups.includes(group.status) ? "" : "-rotate-90"
                                    }`}
                            />
                            <div 
                                className={`w-3 h-3 rounded-full ${!isHex ? group.statusColor : ""}`}
                                style={isHex ? { backgroundColor: group.statusColor } : {}}
                            ></div>
                            <span className="text-sm font-medium text-gray-950">
                                {group.status}
                            </span>
                        </button>

                        {/* Project Rows */}
                        {expandedGroups.includes(group.status) &&
                            group.projects.map((project, index) => (
                                <ProjectRow 
                                    key={project.id} 
                                    project={project} 
                                    index={index}
                                    onProjectClick={handleProjectClick}
                                    onToggleTasks={toggleProjectTasks}
                                    isExpanded={expandedProjects.includes(project.name)}
                                    onCreateTask={handleCreateTask}
                                    formatDate={formatDate}
                                />
                            ))}
                    </div>
                );
            })}

            {/* Task Creation Modal */}
            <CreateNewTaskModalWithFewFields
                isOpen={isTaskModalOpen}
                onClose={() => setIsTaskModalOpen(false)}
                projectId={selectedProject?.id}
                projectName={selectedProject?.name}
                projectIcon={selectedProject?.icon}
            />
        </div>
    );
};

interface ProjectRowProps {
    project: TableProject;
    index: number;
    onProjectClick: (id: string, e: React.MouseEvent) => void;
    onToggleTasks: (name: string, e: React.MouseEvent) => void;
    isExpanded: boolean;
    onCreateTask: (p: { id: string; name: string; icon: string | null }, e: React.MouseEvent) => void;
    formatDate: (d: string) => string;
}

const ProjectRow: React.FC<ProjectRowProps> = ({ 
    project, 
    index, 
    onProjectClick, 
    onToggleTasks, 
    isExpanded,
    onCreateTask,
    formatDate
}) => {
    const { data: tasks } = useGetAllTasksQuery({ projectId: project.id });
    const ProjectIcon = project.icon ? getLibraryIcon(project.icon) : null;
    const isHex = project.status.color.startsWith("#");

    return (
        <div key={project.id}>
            <div
                onClick={(e) => onProjectClick(project.id, e)}
                className={`grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center cursor-pointer ${index % 2 === 1 ? "bg-black/5" : ""
                    }`}
            >
                {/* Name Column with Caret */}
                <div className="flex items-center gap-2">
                    {tasks && tasks.length > 0 && (
                        <button
                            onClick={(e) => onToggleTasks(project.name, e)}
                            className="task-toggle p-1 hover:bg-gray-200 rounded transition-colors"
                        >
                            <FaCaretDown
                                className={`w-3 h-3 text-gray-500 transition-transform ${isExpanded ? "" : "-rotate-90"
                                    }`}
                            />
                        </button>
                    )}
                    <div className="w-5 h-5 flex items-center justify-center">
                        {ProjectIcon ? (
                            React.createElement(ProjectIcon, { className: "w-5 h-5 text-blue-600" })
                        ) : (
                            <div className="w-5 h-5 bg-gray-100 rounded" />
                        )}
                    </div>
                    <span className="text-sm text-gray-950 truncate max-w-[200px]" title={project.name}>
                        {project.name}
                    </span>
                </div>

                {/* Team Column */}
                <div className="flex items-center gap-2">
                    <TeamsSVGComponent />
                    <span className="text-sm text-gray-950 truncate">{project.team}</span>
                </div>

                {/* Priority Column */}
                <div className="text-sm text-gray-950 capitalize">{project.priority}</div>

                {/* Leads Column */}
                <div className="flex items-center">
                    {project.lead?.avatarUrl ? (
                         <Image src={project.lead.avatarUrl} alt={project.lead.displayName} width={24} height={24} className="w-6 h-6 rounded-full" />
                    ) : (
                         <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center"><UserIconSVGComponent className="w-4 h-4 text-gray-400" /></div>
                    )}
                </div>

                {/* Members Column */}
                <div className="flex items-center -space-x-2">
                    {project.assignees?.slice(0, 3).map((member) => (
                        <div key={member.id} className="w-6 h-6 rounded-full border-2 border-white overflow-hidden bg-gray-100 flex items-center justify-center">
                            {member.avatarUrl ? (
                                <Image src={member.avatarUrl} alt={member.displayName} width={24} height={24} className="w-full h-full object-cover" />
                            ) : (
                                <UserIconSVGComponent className="w-4 h-4 text-gray-400" />
                            )}
                        </div>
                    ))}
                    {project.assignees?.length > 3 && (
                        <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[10px] font-medium text-gray-600">
                            +{project.assignees.length - 3}
                        </div>
                    )}
                </div>

                {/* Start Date Column */}
                <div className="flex items-center gap-2">
                    <CalenderDateSVGComponent />
                    <span className="text-sm text-gray-950 whitespace-nowrap">
                        {formatDate(project.startDate)}
                    </span>
                </div>

                {/* End Date Column */}
                <div className="flex items-center gap-2">
                    <CalenderDateSVGComponent />
                    <span className="text-sm text-gray-950 whitespace-nowrap">
                        {formatDate(project.endDate)}
                    </span>
                </div>

                {/* Status Column */}
                <div className="flex items-center gap-2">
                    <div
                        className={`w-3 h-3 rounded-full ${!isHex ? project.status.color : ""}`}
                        style={isHex ? { backgroundColor: project.status.color } : {}}
                    ></div>
                    <span className="text-sm text-gray-950 truncate">
                        {project.status.name}
                    </span>
                </div>
            </div>

            {/* Expanded Tasks Section */}
            {isExpanded && tasks && tasks.length > 0 && (
                <div className="bg-gray-50/50">
                    <button
                        onClick={(e) => onToggleTasks(project.name, e)}
                        className="w-full grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-2 border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors text-left"
                    >
                        <div className="flex items-center gap-2 pl-8">
                            <FaCaretDown className="w-3 h-3 text-gray-500" />
                            <span className="text-sm font-medium text-gray-950">All Tasks</span>
                        </div>
                        <div></div>
                        <div></div>
                        <div></div>
                        <div></div>
                        <div></div>
                        <div></div>
                        <div className="flex items-center justify-end">
                            <div
                                onClick={(e) => onCreateTask({ id: project.id, name: project.name, icon: project.icon }, e)}
                                className="p-1 hover:bg-gray-100 rounded transition-colors cursor-pointer"
                            >
                                <LuPlus className="w-4 h-4 text-gray-500" />
                            </div>
                        </div>
                    </button>

                    {tasks.map((task: { id: string; name: string; status: { color: string; name: string }; assignedTo?: { avatarUrl: string } }, taskIndex: number) => (
                        <div
                            key={task.id || taskIndex}
                            className="grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-2.5 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center"
                        >
                            <div className="flex items-center gap-2 pl-12">
                                <div 
                                    className={`w-2 h-2 rounded-full ${!task.status?.color.startsWith("#") ? task.status?.color : ""}`}
                                    style={task.status?.color.startsWith("#") ? { backgroundColor: task.status.color } : {}}
                                ></div>
                                <span className="text-sm text-gray-700 truncate">{task.name}</span>
                            </div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div className="flex items-center justify-end">
                                {task.assignedTo?.avatarUrl ? (
                                    <Image src={task.assignedTo.avatarUrl} alt="Assigned" width={20} height={20} className="w-5 h-5 rounded-full" />
                                ) : (
                                    <UserIconSVGComponent className="w-4 h-4 text-gray-400" />
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProjectsTable;
