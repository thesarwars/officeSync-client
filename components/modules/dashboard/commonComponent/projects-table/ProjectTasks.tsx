/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import Image from "next/image";
import { LuPlus } from "react-icons/lu";
import { FaCaretDown } from "react-icons/fa6";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";

interface ProjectTasksProps {
    projectId: string;
    projectName: string;
    projectIcon: string | null;
    tasks: any[];
    isExpanded: boolean;
    onToggleTasks: (name: string, e: React.MouseEvent) => void;
    onCreateTask: (p: { id: string; name: string; icon: string | null }, e: React.MouseEvent) => void;
}

const ProjectTasks: React.FC<ProjectTasksProps> = ({
    projectId,
    projectName,
    projectIcon,
    tasks,
    isExpanded,
    onToggleTasks,
    onCreateTask,
}) => {
    if (!isExpanded || !tasks || tasks?.length === 0) return null;

    return (
        <div className="bg-gray-50/50">
            <button
                onClick={(e) => onToggleTasks(projectName, e)}
                className="w-full grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr_60px] gap-4 px-6 py-2 border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors text-left"
            >
                <div className="flex items-center gap-2 pl-8">
                    <FaCaretDown className="w-3 h-3 text-gray-500" />
                    <span className="text-sm font-medium text-gray-950">All Tasks</span>
                </div>
                <div />
                <div />
                <div />
                <div />
                <div />
                <div />
                <div />
                <div className="flex items-center justify-end">
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            onCreateTask({ id: projectId, name: projectName, icon: projectIcon }, e);
                        }}
                        className="p-1 hover:bg-gray-200 rounded transition-colors cursor-pointer"
                    >
                        <LuPlus className="w-4 h-4 text-gray-500" />
                    </div>
                </div>
            </button>

            {tasks.map((task, taskIndex) => (
                <div
                    key={task?.id || taskIndex}
                    className="grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr_60px] gap-4 px-6 py-2.5 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center"
                >
                    <div className="flex items-center gap-2 pl-12">
                        <div
                            className={`w-2 h-2 rounded-full ${!task?.status?.color?.startsWith("#") ? task?.status?.color : ""}`}
                            style={task?.status?.color?.startsWith("#") ? { backgroundColor: task?.status?.color } : {}}
                        />
                        <span className="text-sm text-gray-700 truncate">{task?.name}</span>
                    </div>
                    <div />
                    <div />
                    <div />
                    <div />
                    <div />
                    <div />
                    <div />
                    <div className="flex items-center justify-end">
                        {task?.assignedTo?.avatarUrl ? (
                            <Image
                                src={task?.assignedTo?.avatarUrl}
                                alt="Assigned"
                                width={20}
                                height={20}
                                className="w-5 h-5 rounded-full"
                            />
                        ) : (
                            <UserIconSVGComponent className="w-4 h-4 text-gray-400" />
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ProjectTasks;
