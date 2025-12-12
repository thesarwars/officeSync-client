"use client";
import React, { useState } from "react";
import Image, { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";

import CalenderDateSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/CalenderDate";
import LeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Lead";
import MembersSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Members";
import TeamsSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Teams";
import { FaCaretDown } from "react-icons/fa6";
import { GoArrowDown } from "react-icons/go";
import { LuPlus } from "react-icons/lu";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";


interface Task {
    name: string;
    status: {
        name: string;
        color: string;
    };
    assigned: string;
}

interface Project {
    icon: string | StaticImageData;
    name: string;
    team: string;
    priority: string;
    leads: number;
    members: number;
    endDate: string;
    created: string;
    progress: number;
    progressColor: string;
    tasks?: Task[];
}

interface ProjectGroup {
    status: string;
    statusColor: string;
    statusBgColor: string;
    projects: Project[];
}

interface ProjectsTableProps {
    data: ProjectGroup[];
}

const ProjectsTable: React.FC<ProjectsTableProps> = ({ data }) => {
    const router = useRouter();
    const [expandedGroups, setExpandedGroups] = useState<string[]>(
        data.map((group) => group.status)
    );
    const [expandedProjects, setExpandedProjects] = useState<string[]>([]);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [selectedProjectForTask, setSelectedProjectForTask] = useState<number | null>(null);

    const handleProjectClick = (projectName: string, index: number, event: React.MouseEvent) => {
        // Prevent navigation if clicking on the caret icon
        const target = event.target as HTMLElement;
        if (target.closest('.task-toggle')) {
            return;
        }
        // Navigate to project page with a simple ID (you can make this dynamic later)
        router.push(`/project/${index + 1}`);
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

    const handleCreateTask = (projectId: number, event: React.MouseEvent) => {
        event.stopPropagation();
        setSelectedProjectForTask(projectId);
        setIsTaskModalOpen(true);
    };

    return (
        <div className="w-full ">
            {/* Table Header */}
            <div className="grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center gap-1 text-sm font-medium text-gray-950 pl-6">
                    Name
                    <GoArrowDown className="w-4 h-4" />
                </div>
                <div className="text-sm font-medium text-gray-950">Team</div>
                <div className="text-sm font-medium text-gray-950">Priority</div>
                <div className="text-sm font-medium text-gray-950">Leads</div>
                <div className="text-sm font-medium text-gray-950">Members</div>
                <div className="text-sm font-medium text-gray-950">Created</div>
                <div className="text-sm font-medium text-gray-950">End Date</div>

                <div className="text-sm font-medium text-gray-950">Status</div>
            </div>

            {/* Table Body */}
            {data.map((group) => (
                <div key={group.status}>
                    {/* Group Header */}
                    <button
                        onClick={() => toggleGroup(group.status)}
                        className={`w-full px-6 py-2 flex items-center gap-2 border-b border-gray-200 ${group.statusBgColor} hover:opacity-80 transition-all text-left`}
                    >
                        <FaCaretDown
                            className={`w-4 h-4 text-gray-500 transition-transform ${expandedGroups.includes(group.status) ? "" : "-rotate-90"
                                }`}
                        />
                        <div className={`w-3 h-3 rounded-full ${group.statusColor}`}></div>
                        <span className="text-sm font-medium text-gray-950">
                            {group.status}
                        </span>
                    </button>

                    {/* Project Rows */}
                    {expandedGroups.includes(group.status) &&
                        group.projects.map((project, index) => (
                            <div key={index}>
                                {/* Project Row */}
                                <div
                                    onClick={(e) => handleProjectClick(project.name, index, e)}
                                    className={`grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center cursor-pointer ${index % 2 === 1 ? "bg-black/5" : ""
                                        }`}
                                >
                                    {/* Name Column with Caret */}
                                    <div className="flex items-center gap-2">
                                        {project.tasks && project.tasks.length > 0 && (
                                            <button
                                                onClick={(e) => toggleProjectTasks(project.name, e)}
                                                className="task-toggle p-1 hover:bg-gray-200 rounded transition-colors"
                                            >
                                                <FaCaretDown
                                                    className={`w-3 h-3 text-gray-500 transition-transform ${expandedProjects.includes(project.name) ? "" : "-rotate-90"
                                                        }`}
                                                />
                                            </button>
                                        )}
                                        <Image
                                            src={project.icon}
                                            alt={project.name}
                                            width={20}
                                            height={20}
                                            className="rounded"
                                        />
                                        <span className="text-sm text-gray-950">{project.name}</span>
                                    </div>

                                    {/* Team Column */}
                                    <div className="flex items-center gap-2">
                                        <TeamsSVGComponent />
                                        <span className="text-sm text-gray-950">{project.team}</span>
                                    </div>

                                    {/* Priority Column */}
                                    <div className="text-sm text-gray-950">{project.priority}</div>

                                    {/* Leads Column */}
                                    <div className="flex items-start ">
                                        <LeadSVGComponent />
                                    </div>

                                    {/* Members Column */}
                                    <div className="flex items-start">
                                        <MembersSVGComponent />
                                    </div>

                                    {/* Created Column */}

                                    <div className="flex items-center gap-2">
                                        <CalenderDateSVGComponent />
                                        <span className="text-sm text-gray-950 whitespace-nowrap">
                                            {project.created}
                                        </span>
                                    </div>

                                    {/* End Date Column */}
                                    <div className="flex items-center gap-2">
                                        <CalenderDateSVGComponent />
                                        <span className="text-sm text-gray-950 whitespace-nowrap">
                                            {project.endDate}
                                        </span>
                                    </div>



                                    {/* Status Column */}
                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`w-4 h-4 rounded-full ${project.progressColor}`}
                                        ></div>
                                        <span className="text-sm text-gray-950">
                                            {project.progress}%
                                        </span>
                                    </div>
                                </div>

                                {/* Expanded Tasks Section */}
                                {expandedProjects.includes(project.name) && project.tasks && project.tasks.length > 0 && (
                                    <div className="bg-gray-50/50">
                                        {/* All Tasks Header - Clickable */}
                                        <button
                                            onClick={(e) => toggleProjectTasks(project.name, e)}
                                            className="w-full grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-2 border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors text-left"
                                        >
                                            <div className="flex items-center gap-2 pl-8">
                                                <FaCaretDown
                                                    className={`w-3 h-3 text-gray-500 transition-transform ${expandedProjects.includes(project.name) ? "" : "-rotate-90"
                                                        }`}
                                                />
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
                                                    onClick={(e) => handleCreateTask(index + 1, e)}
                                                    className="p-1 hover:bg-gray-100 rounded transition-colors cursor-pointer"
                                                >
                                                    <LuPlus className="w-4 h-4 text-gray-500" />
                                                </div>
                                            </div>
                                        </button>

                                        {/* Task Rows */}
                                        {project.tasks.map((task, taskIndex) => (
                                            <div
                                                key={taskIndex}
                                                className="grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr] gap-4 px-6 py-2.5 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center"
                                            >
                                                {/* Task Name with Status Color */}
                                                <div className="flex items-center gap-2 pl-12">
                                                    <div className={`w-2 h-2 rounded-full ${task.status.color}`}></div>
                                                    <span className="text-sm text-gray-700">{task.name}</span>
                                                </div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                {/* Assigned Member */}
                                                <div className="flex items-center justify-end">
                                                    <LeadSVGComponent />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                </div>
            ))}

            {/* Task Creation Modal */}
            <CreateNewTaskModalWithFewFields
                isOpen={isTaskModalOpen}
                onClose={() => setIsTaskModalOpen(false)}
                projectId={selectedProjectForTask || undefined}
            />
        </div>
    );
};

export default ProjectsTable;
