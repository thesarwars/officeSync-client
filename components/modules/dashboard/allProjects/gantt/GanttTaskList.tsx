import { useState } from "react";
import Image from "next/image";
import { AiOutlineDash } from "react-icons/ai";
import { FaCaretDown, FaCaretRight } from "react-icons/fa6";

import AssignedLeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AssignedLead";
import EmailSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Email";
import ArrowReturnLeftSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ArrowReturnLeft";
import RemainderSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Remainder";

interface Task {
    name: string;
    status: {
        name: string;
        color: string;
    };
    team?: string;
    assignees: string[];
    startDate: string;
    endDate: string;
    priority: string;
    budgetIssues?: {
        name: string;
        startDate: string;
        endDate: string;
    };
    subTask?: Task[];
}

interface Project {
    id: number;
    projectName: string;
    projectImage: any;
    status: {
        name: string;
        icon: any;
    };
    priority: string;
    team: string;
    lead: {
        name: string;
        profileImage: string;
    };
    startDate: string;
    endDate: string;
    task: Task[];
}

interface SelectedTask {
    projectId: number;
    taskIndex: number;
}

interface GanttTaskListProps {
    projects: Project[];
    onExpandChange?: (expandedIds: number[]) => void;
    expandedProjects?: number[];
    selectedTask?: SelectedTask | null;
    onTaskSelect?: (projectId: number, taskIndex: number) => void;
}

const GanttTaskList = ({
    projects,
    onExpandChange,
    expandedProjects: controlledExpandedProjects,
    selectedTask,
    onTaskSelect,
}: GanttTaskListProps) => {
    const [internalExpandedProjects, setInternalExpandedProjects] = useState<
        number[]
    >([]);

    const expandedProjects =
        controlledExpandedProjects ?? internalExpandedProjects;

    const toggleProject = (projectId: number) => {
        const newExpanded = expandedProjects.includes(projectId)
            ? expandedProjects.filter((id) => id !== projectId)
            : [...expandedProjects, projectId];

        if (onExpandChange) {
            onExpandChange(newExpanded);
        } else {
            setInternalExpandedProjects(newExpanded);
        }
    };

    const truncateText = (text: string, maxLength: number = 18) => {
        return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
    };

    const isTaskSelected = (projectId: number, taskIndex: number) => {
        return (
            selectedTask?.projectId === projectId &&
            selectedTask?.taskIndex === taskIndex
        );
    };

    return (
        <div className="w-full h-full  overflow-y-auto overflow-x-hidden border-r border-gray-200 flex flex-col  ">
            {/* Header */}
            <div className="h-[60px] border-b border-gray-200 flex items-center justify-center px-4 py-4">
                <h3 className="text-[16px] font-semibold text-center text-gray-900">Project Name</h3>
            </div>

            {/* Project List */}
            <div className="flex-1  pb-10 ">
                {projects.map((project) => {
                    const isExpanded = expandedProjects.includes(project.id);
                    const StatusIcon = project.status.icon;

                    return (
                        <div key={project.id} className="border-b border-gray-100 ">
                            {/* Project Row */}
                            <div
                                className="h-[52px] flex items-center justify-between gap-2 px-3 hover:bg-gray-50 cursor-pointer transition-colors"
                                onClick={() => toggleProject(project.id)}
                            >
                                <div className="flex items-center gap-2">
                                    {/* Expand/Collapse Icon */}
                                    <button className="flex-shrink-0 w-4 h-4 flex items-center justify-center text-gray-500">
                                        {isExpanded ? (
                                            <FaCaretDown className="w-4 h-4" />
                                        ) : (
                                            <FaCaretRight className="w-4 h-4" />
                                        )}
                                    </button>

                                    {/* Project Image */}
                                    <div className="flex-shrink-0 w-6 h-6 rounded overflow-hidden">
                                        <Image
                                            src={project.projectImage}
                                            alt={project.projectName}
                                            width={20}
                                            height={20}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    {/* Project Name */}
                                    <span className="text-sm text-gray-900 font-medium flex-shrink min-w-0">
                                        {truncateText(project.projectName)}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    {/* Status Icon */}
                                    <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                                        <StatusIcon className="w-5 h-5" />
                                    </div>

                                    {/* Priority */}
                                    <div className="flex-shrink-0 relative group ">
                                        <AiOutlineDash className="w-5 h-5 text-gray-600" />
                                        {/* Tooltip */}
                                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                                            {project.priority}
                                        </div>
                                    </div>

                                    {/* Lead Profile */}
                                    <div className="flex-shrink-0 relative group">
                                        {project.lead.profileImage ? (
                                            <div className="w-6 h-6 rounded-full overflow-hidden border border-gray-200">
                                                <Image
                                                    src={project.lead.profileImage}
                                                    alt={project.lead.name}
                                                    width={24}
                                                    height={24}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className="w-6 h-6 flex items-center justify-center">
                                                <AssignedLeadSVGComponent className="w-5 h-5" />
                                            </div>
                                        )}
                                        {/* Tooltip */}
                                        <div className="absolute right-10   bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                            {project.lead.name}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Task List (Expanded) */}
                            {isExpanded && (
                                <div className="bg-gray-50">
                                    {project.task.map((task, index) => {
                                        const isSelected = isTaskSelected(project.id, index);

                                        return (
                                            <div
                                                key={index}
                                                className="h-[44px] flex items-center gap-2 px-3 pl-11 hover:bg-gray-100 cursor-pointer transition-colors"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onTaskSelect?.(project.id, index);
                                                }}
                                            >
                                                {/* Toggle Check Icon */}
                                                {isSelected ? (
                                                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                                                        <svg
                                                            className="w-3 h-3 text-white"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={3}
                                                                d="M5 13l4 4L19 7"
                                                            />
                                                        </svg>
                                                    </div>
                                                ) : (
                                                    <div className="flex-shrink-0 w-5 h-5 rounded-full border-2 border-gray-300 bg-white"></div>
                                                )}

                                                {/* Task Name */}
                                                <span className="text-sm text-gray-700 flex-1 min-w-0 truncate">
                                                    {task.name}
                                                </span>

                                                {/* Action Icons */}
                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    <button className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors">
                                                        <EmailSVGComponent className="w-4 h-4" color={"#09090B"} />
                                                    </button>
                                                    <button className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors">
                                                        <RemainderSVGComponent className="w-4 h-4" />
                                                    </button>
                                                    <button className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors">
                                                        <ArrowReturnLeftSVGComponent className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default GanttTaskList;