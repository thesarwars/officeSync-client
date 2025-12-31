import { useState } from "react";
import { FaCaretDown } from "react-icons/fa6";
import { AiFillCaretRight } from "react-icons/ai";
import { BsInfoSquare } from "react-icons/bs";
import Image from "next/image";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";
import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";

import { Task } from "@/types/tasks/Tasks";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";

interface TasksTableProps {
    data: Task[];
}

const TasksTable: React.FC<TasksTableProps> = ({ data }) => {
    // Group tasks by status
    const groupedTasks = data.reduce((acc, task) => {
        const statusName = task.status?.name || "Unassigned";
        if (!acc[statusName]) {
            acc[statusName] = {
                color: task.status?.color || "#71717A",
                tasks: [],
            };
        }
        acc[statusName].tasks.push(task);
        return acc;
    }, {} as Record<string, { color: string; tasks: Task[] }>);

  

    // State for expanded status groups
    const [expandedStatus, setExpandedStatus] = useState<Record<string, boolean>>(
        Object.keys(groupedTasks).reduce((acc, status) => {
            acc[status] = true;
            return acc;
        }, {} as Record<string, boolean>)
    );

    const toggleStatus = (statusName: string) => {
        setExpandedStatus((prev) => ({
            ...prev,
            [statusName]: !prev[statusName],
        }));
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    const getStatusBgColor = (color: string) => {
        // Since we have hex codes, we can use them for background with opacity
        return { backgroundColor: `${color}10` }; // 10 is approx 6% opacity
    };

    const getStatusDotColor = (color: string) => {
        return { backgroundColor: color };
    };

    return (
        <div className="w-full">
            {Object.entries(groupedTasks).map(([statusName, { color, tasks }]) => (
                <div key={statusName}>
                    {/* Status Header Row */}
                    <div
                        className="h-9 flex items-center px-4 cursor-pointer hover:opacity-80 transition-opacity"
                        style={getStatusBgColor(color)}
                        onClick={() => toggleStatus(statusName)}
                    >
                        <div className="flex items-center gap-2">
                            {expandedStatus[statusName] ? (
                                <FaCaretDown className="w-4 h-4 text-gray-600" />
                            ) : (
                                <AiFillCaretRight className="w-4 h-4 text-gray-600" />
                            )}
                            <span
                                className="w-3 h-3 rounded-full"
                                style={getStatusDotColor(color)}
                            ></span>
                            <span className="text-sm font-medium text-gray-900">
                                {statusName} {tasks.length}
                            </span>
                        </div>
                    </div>

                    {/* Task Rows */}
                    {expandedStatus[statusName] &&
                        tasks.map((task) => {
                            const ProjectIcon = getLibraryIcon(task.project?.icon || "Briefcase");
                            return (
                                <div
                                    key={task.id}
                                    className="h-[52px] border-b border-gray-200 flex items-center px-4 hover:bg-gray-50 transition-colors"
                                >
                                    {/* Left Side - Task Info */}
                                    <div className="flex items-center gap-3 flex-1 ml-6">
                                        <div className="relative group/priority">
                                            <BsInfoSquare className="w-4 h-4 text-gray-400 shrink-0 cursor-pointer" />
                                            <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/priority:opacity-100 transition-opacity whitespace-nowrap z-50 capitalize">
                                                {task.priority}
                                            </div>
                                        </div>
                                        <span
                                            className="w-3 h-3 rounded-full shrink-0"
                                            style={getStatusDotColor(color)}
                                        ></span>
                                        <div className="flex items-center gap-2 text-sm text-gray-900">
                                            <span className="font-medium">{task.name}</span>
                                            {task.parentTaskIdentifier && (
                                                <>
                                                    <span className="text-gray-400">›</span>
                                                    <span className="text-gray-600">{task.parentTaskIdentifier}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Side - Metadata */}
                                    <div className="flex items-center gap-3">
                                        {/* Label */}
                                        {task.label && (
                                            <div className="relative group/label">
                                                <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white cursor-pointer">
                                                    <LabelSVGComponent className="w-4 h-4" color={task.label.color} />
                                                    <span className="text-sm text-gray-700">{task.label.name}</span>
                                                </div>
                                                <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/label:opacity-100 transition-opacity whitespace-nowrap z-50">
                                                    {task.label.name}
                                                </div>
                                            </div>
                                        )}

                                        {/* Project */}
                                        <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                                            {ProjectIcon && <ProjectIcon className="w-4 h-4 text-gray-700" />}
                                            <span className="text-sm text-gray-700">
                                                {task.project?.name}
                                            </span>
                                        </div>

                                        {/* From Date */}
                                        <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                                            <DateSVGComponent className="w-4 h-4" />
                                            <span className="text-sm text-gray-700">
                                                {formatDate(task.startDate)}
                                            </span>
                                        </div>

                                        {/* To Date */}
                                        <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                                            <DateSVGComponent className="w-4 h-4" />
                                            <span className="text-sm text-gray-700">
                                                {formatDate(task.endDate)}
                                            </span>
                                        </div>
                                        {/* Member */}
                                        <div className="flex -space-x-2">
                                            {task.assignees?.map((assignee) => (
                                                <div key={assignee.id} className="relative group/member">
                                                    {assignee.avatarUrl ? (
                                                        <Image
                                                            src={assignee.avatarUrl}
                                                            alt={assignee.displayName}
                                                            width={32}
                                                            height={32}
                                                            className="rounded-full border-2 border-white"
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold border-2 border-white">
                                                            {assignee.displayName.split(" ").map(n => n[0]).join("")}
                                                        </div>
                                                    )}
                                                    <div className="absolute left-0 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/member:opacity-100 transition-opacity whitespace-nowrap z-50">
                                                        {assignee.displayName}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                </div>
            ))}
        </div>
    );
};

export default TasksTable;
