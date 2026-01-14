"use client";
import React from "react";
import { FaCaretDown } from "react-icons/fa6";
import { AiFillCaretRight } from "react-icons/ai";
import TaskRow from "./TaskRow";
import { Task } from "@/types/tasks/Tasks";

interface TaskStatusGroupProps {
    statusName: string;
    color: string;
    tasks: Task[];
    isExpanded: boolean;
    onToggleStatus: (name: string) => void;
    formatDate: (dateString?: string) => string | null;
    getStatusDotColor: (color: string) => { backgroundColor: string };
    getStatusBgColor: (color: string) => { backgroundColor: string };
    onDeleteTask: (id: string, name: string) => void;
    hideActions?: boolean;
}

const TaskStatusGroup: React.FC<TaskStatusGroupProps> = ({
    statusName,
    color,
    tasks,
    isExpanded,
    onToggleStatus,
    formatDate,
    getStatusDotColor,
    getStatusBgColor,
    onDeleteTask,
    hideActions,
}) => {
    // console.log("tasks", tasks);
    // console.log("tasks", `${statusName} ${tasks.length}`);
    return (
        <div key={statusName}>
            {/* Status Header Row */}
            <div
                className="h-9 flex items-center px-4 cursor-pointer hover:opacity-80 transition-opacity"
                style={getStatusBgColor(color)}
                onClick={() => onToggleStatus(statusName)}
            >
                <div className="flex items-center gap-2">
                    {isExpanded ? (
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
            {isExpanded &&
                tasks.map((task) => (
                    <TaskRow
                        key={task?.id}
                        task={task}
                        color={color}
                        formatDate={formatDate}
                        getStatusDotColor={getStatusDotColor}
                        onDelete={onDeleteTask}
                        hideActions={hideActions}
                    />
                ))}
        </div>
    );
};

export default TaskStatusGroup;
