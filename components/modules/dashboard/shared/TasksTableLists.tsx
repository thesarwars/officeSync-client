import { useState } from "react";
import { FaCaretDown } from "react-icons/fa6";
import { AiFillCaretRight } from "react-icons/ai";
import { BsInfoSquare } from "react-icons/bs";
import Image from "next/image";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";
import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";

interface Task {
    id: number;
    name: string;
    projectName: string;
    projectIcon: string;
    label: string;
    fromDate: string;
    toDate: string;
    status: {
        name: string;
        color: string;
    };
    parentTask: string;
    member: string;
}

interface TasksTableProps {
    data: Task[];
}

const TasksTable: React.FC<TasksTableProps> = ({ data }) => {
    // Group tasks by status
    const groupedTasks = data.reduce((acc, task) => {
        const statusName = task.status.name;
        if (!acc[statusName]) {
            acc[statusName] = {
                color: task.status.color,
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

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    const getStatusBgColor = (color: string) => {
        // Convert main color to lighter background color
        const colorMap: Record<string, string> = {
            "lime-400": "bg-lime-50",
            "purple-400": "bg-purple-50",
            "blue-400": "bg-blue-50",
            "red-400": "bg-red-50",
            "green-400": "bg-green-50",
        };
        return colorMap[color] || "bg-gray-50";
    };

    const getStatusDotColor = (color: string) => {
        const colorMap: Record<string, string> = {
            "lime-400": "bg-lime-400",
            "purple-400": "bg-purple-400",
            "blue-400": "bg-blue-400",
            "red-400": "bg-red-400",
            "green-400": "bg-green-400",
        };
        return colorMap[color] || "bg-gray-400";
    };

    return (
        <div className="w-full">
            {Object.entries(groupedTasks).map(([statusName, { color, tasks }]) => (
                <div key={statusName}>
                    {/* Status Header Row */}
                    <div
                        className={`h-9 ${getStatusBgColor(
                            color
                        )} flex items-center px-4 cursor-pointer hover:opacity-80 transition-opacity`}
                        onClick={() => toggleStatus(statusName)}
                    >
                        <div className="flex items-center gap-2">
                            {expandedStatus[statusName] ? (
                                <FaCaretDown className="w-4 h-4 text-gray-600" />
                            ) : (
                                <AiFillCaretRight className="w-4 h-4 text-gray-600" />
                            )}
                            <span
                                className={`w-3 h-3 rounded-full ${getStatusDotColor(color)}`}
                            ></span>
                            <span className="text-sm font-medium text-gray-900">
                                {statusName} {tasks.length}
                            </span>
                        </div>
                    </div>

                    {/* Task Rows */}
                    {expandedStatus[statusName] &&
                        tasks.map((task) => (
                            <div
                                key={task.id}
                                className="h-[52px] border-b border-gray-200 flex items-center px-4 hover:bg-gray-50 transition-colors"
                            >
                                {/* Left Side - Task Info */}
                                <div className="flex items-center gap-3 flex-1 ml-6">
                                    <BsInfoSquare className="w-4 h-4 text-gray-400 shrink-0" />
                                    <span
                                        className={`w-3 h-3 rounded-full ${getStatusDotColor(
                                            color
                                        )} shrink-0`}
                                    ></span>
                                    <div className="flex items-center gap-2 text-sm text-gray-900">
                                        <span className="font-medium">{task.name}</span>
                                        {task.parentTask && (
                                            <>
                                                <span className="text-gray-400">›</span>
                                                <span className="text-gray-600">{task.parentTask}</span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Right Side - Metadata */}
                                <div className="flex items-center gap-3">
                                    {/* Label */}
                                    <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                                        <LabelSVGComponent className="w-4 h-4" />
                                        <span className="text-sm text-gray-700">{task.label}</span>
                                    </div>

                                    {/* Project */}
                                    <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                                        <Image
                                            src={task.projectIcon}
                                            alt={task.projectName}
                                            width={16}
                                            height={16}
                                            className="rounded"
                                        />
                                        <span className="text-sm text-gray-700">
                                            {task.projectName}
                                        </span>
                                    </div>

                                    {/* From Date */}
                                    <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                                        <DateSVGComponent className="w-4 h-4" />
                                        <span className="text-sm text-gray-700">
                                            {formatDate(task.fromDate)}
                                        </span>
                                    </div>

                                    {/* To Date */}
                                    <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                                        <DateSVGComponent className="w-4 h-4" />
                                        <span className="text-sm text-gray-700">
                                            {formatDate(task.toDate)}
                                        </span>
                                    </div>
                                    {/* Member */}
                                    <Image
                                        src={task.member}
                                        alt="member"
                                        width={32}
                                        height={32}
                                        className="rounded-full"
                                    />
                                </div>
                            </div>
                        ))}
                </div>
            ))}
        </div>
    );
};

export default TasksTable;
