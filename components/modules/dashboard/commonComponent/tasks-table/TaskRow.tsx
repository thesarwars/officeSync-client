"use client";
import React, { useMemo, memo, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BsInfoSquare, BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineDelete } from "react-icons/ai";
import { LuArchiveRestore } from "react-icons/lu";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";
import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";
import { Task } from "@/types/tasks/Tasks";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";

import { useDropdown } from "@/hooks/useDropdown";
import { useRole } from "@/hooks/useRole";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";

interface TaskRowProps {
    task: Task;
    color: string;
    formatDate: (dateString?: string) => string | null;
    getStatusDotColor: (color: string) => { backgroundColor: string };
    onDelete: (id: string, name: string) => void;
    hideActions?: boolean;
    deletedOnly?: boolean;
    onRestore?: (id: string, name: string) => void;
}

const TaskRow = memo(({
    task,
    color,
    formatDate,
    getStatusDotColor,
    onDelete,
    hideActions,
    deletedOnly,
    onRestore,
}: TaskRowProps) => {
    //console.log("🎨 [Render] TaskRow")
    const {
        isDropdownOpen,
        dropdownPosition,
        buttonRef,
        dropdownRef,
        toggleDropdown,
        closeDropdown,
    } = useDropdown();

    const { isMember } = useRole();
    
    const router = useRouter();
  
    const ProjectIcon = useMemo(() => {
        return task.project?.icon ? getLibraryIcon(task.project.icon) : null;
    }, [task.project]);

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        closeDropdown();
        onDelete(task.id, task.name);
    };

    const [isRestoring, setIsRestoring] = useState(false);

    const handleRestoreClick = async (e: React.MouseEvent) => {
        e.stopPropagation();
        closeDropdown();
        setIsRestoring(true);
        try {
            await onRestore?.(task.id, task.name);
        } finally {
            setIsRestoring(false);
        }
    };

    const handleRowClick = () => {
        if (deletedOnly) return;
        router.push(`/task/${task.id}`);
    };

    return (
        <div
            onClick={handleRowClick}
            className={`h-[52px] border-b border-gray-200 flex items-center px-4 transition-colors ${
                deletedOnly ? "cursor-default" : "cursor-pointer hover:bg-gray-50"
            }`}
        >
            {/* Left Side - Task Info */}
            <div className="flex items-center gap-3 flex-1 ml-6">
                <div className="relative group/priority">
                    <BsInfoSquare className="w-4 h-4 text-gray-400 shrink-0 cursor-pointer" />
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/priority:opacity-100 transition-opacity whitespace-nowrap z-50 capitalize">
                        {task?.priority || "Normal"}
                    </div>
                </div>
                <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={getStatusDotColor(color)}
                ></span>
                <div className="flex items-center gap-2 text-sm text-gray-900">
                    <span className="font-medium">{task?.name}</span>
                    {task?.parentTask && (
                        <>
                            <span className="text-gray-400">›</span>
                            <span className="text-gray-600">{task?.parentTask?.name}</span>
                        </>
                    )}
                </div>
            </div>

            {/* Right Side - Metadata */}
            <div className="flex items-center gap-3">
                {/* Labels */}
                {task?.activeLabels && task?.activeLabels?.length > 0 && (
                    <div className="flex items-center gap-1.5">
                        {task?.activeLabels?.map((label) => {
                            const LabelIcon = label?.icon ? getLibraryIcon(label?.icon) : null;
                            return (
                                <div key={label?.id} className="relative group/label">
                                    <div 
                                        className="flex items-center justify-center w-8 h-8 rounded-full border border-gray-200 bg-white cursor-pointer transition-transform hover:scale-110"
                                        style={{ backgroundColor: `${label?.color}20` }}
                                    >
                                        {LabelIcon ? (
                                            React.createElement(LabelIcon, { 
                                                className: "w-4 h-4",
                                                color: label?.color 
                                            })
                                        ) : (
                                            <LabelSVGComponent className="w-4 h-4" color={label?.color} />
                                        )}
                                    </div>
                                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/label:opacity-100 transition-opacity whitespace-nowrap z-50">
                                        {label?.name}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Project */}
                <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                    {task?.project ? (
                        <>
                            {ProjectIcon ? (
                                React.createElement(ProjectIcon, { className: "w-4 h-4 text-blue-600" })
                            ) : (
                                <div className="w-4 h-4 bg-gray-100 rounded" />
                            )}
                            <span className="text-sm text-gray-700">{task?.project?.name}</span>
                        </>
                    ) : (
                        <>
                            <div className="w-4 h-4 bg-gray-100 rounded" />
                            <span className="text-sm text-gray-400 italic">---</span>
                        </>
                    )}
                </div>

                {/* From Date */}
                <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                    <DateSVGComponent className="w-4 h-4" />
                    {task?.startDate ? (
                        <span className="text-sm text-gray-700">
                            {formatDate(task?.startDate)}
                        </span>
                    ) : (
                        <span className="text-sm text-gray-400 italic">---</span>
                    )}
                </div>

                {/* To Date */}
                <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                    <DateSVGComponent className="w-4 h-4" />
                    {task?.endDate ? (
                        <span className="text-sm text-gray-700">
                            {formatDate(task?.endDate)}
                        </span>
                    ) : (
                        <span className="text-sm text-gray-400 italic">---</span>
                    )}
                </div>

                {/* Member */}
                <div className="flex -space-x-2">
                    {task?.assignees && task?.assignees?.length > 0 ? (
                        <>
                            {task?.assignees?.slice(0, 3).map((assignee) => (
                                <div key={assignee?.id} className="relative group/member">
                                    {assignee?.avatarUrl ? (
                                        <Image
                                            src={assignee?.avatarUrl}
                                            alt={assignee?.displayName}
                                            width={32}
                                            height={32}
                                            className="rounded-full border-2 border-white w-8 h-8 object-cover"
                                        />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-gray-200  flex items-center justify-center text-xs font-semibold ">
                                            {/* {assignee?.displayName?.split(" ").map((n) => n[0]).join("")} */}
                                             <UserIconSVGComponent className="w-6 h-6 text-gray-400" />
                                        </div>
                                       
                                    )}
                                    <div className="absolute left-0 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/member:opacity-100 transition-opacity whitespace-nowrap z-50">
                                        {assignee?.displayName}
                                    </div>
                                </div>
                            ))}
                            {task?.assignees?.length > 3 && (
                                <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[10px] font-semibold text-gray-600">
                                    +{task?.assignees?.length - 3}
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                            <div className="w-4 h-4 bg-gray-200 rounded-full" />
                        </div>
                    )}
                </div>

                {/* Actions Menu */}
                {!hideActions && (
                    <div className="relative ml-2">
                        {deletedOnly ? (
                            <button
                                onClick={handleRestoreClick}
                                disabled={isRestoring}
                                className={`p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-all flex items-center gap-2 group/restore ${isRestoring ? "opacity-70 cursor-not-allowed" : ""}`}
                                title={isRestoring ? "Restoring..." : "Restore Task"}
                            >
                                {isRestoring ? (
                                    <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <LuArchiveRestore className="w-5 h-5 group-hover/restore:scale-110 transition-transform" />
                                )}
                                <span className="text-xs font-medium hidden lg:inline">
                                    {isRestoring ? "Restoring..." : "Restore"}
                                </span>
                            </button>
                        ) : (
                            <>
                                <button
                                    ref={buttonRef}
                                    onClick={toggleDropdown}
                                    disabled={isMember}
                                    className={`p-1.5 rounded transition-colors ${
                                        isMember 
                                        ? "opacity-30 cursor-not-allowed" 
                                        : "hover:bg-gray-200 text-gray-600"
                                    }`}
                                >
                                    <BsThreeDotsVertical className="w-4 h-4" />
                                </button>

                                {/* Dropdown Menu - Portaled */}
                                {isDropdownOpen && dropdownPosition && createPortal(
                                    <div 
                                        ref={dropdownRef}
                                        style={{ 
                                            position: 'absolute', 
                                            top: dropdownPosition.top + 4, 
                                            left: dropdownPosition.left,
                                            zIndex: 9999 
                                        }}
                                        className="w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            onClick={handleDeleteClick}
                                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                        >
                                            <AiOutlineDelete className="w-4 h-4" />
                                            <span>Archive Task</span>
                                        </button>
                                    </div>,
                                    document.body
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
});

TaskRow.displayName = "TaskRow";

export default TaskRow;
