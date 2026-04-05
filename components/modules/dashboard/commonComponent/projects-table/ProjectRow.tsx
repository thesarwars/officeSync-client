import React, { memo, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { FaCaretDown } from "react-icons/fa6";
import { BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineDelete } from "react-icons/ai";
import { LuArchiveRestore } from "react-icons/lu";
import { useGetLibraryIcon, useGetTeamIcon } from "@/hooks/useIcon";
import TeamsSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Teams";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import CalenderDateSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/CalenderDate";
import ProjectTasks from "./ProjectTasks";
import { TableProject } from "../ProjectsTableLists";

import { useDropdown } from "@/hooks/useDropdown";
import { useRole } from "@/hooks/useRole";

interface ProjectRowProps {
    project: TableProject;
    index: number;
    onProjectClick: (id: string, e: React.MouseEvent) => void;
    onToggleTasks: (name: string, e: React.MouseEvent) => void;
    isExpanded: boolean;
    onCreateTask: (p: { id: string; name: string; icon: string | null }, e: React.MouseEvent) => void;
    formatDate: (d: string | undefined) => string;
    onDeleteProject: (id: string, name: string) => void;
    hideActions?: boolean;
    hideTasks?: boolean;
    deletedOnly?: boolean;
    onRestoreProject?: (id: string, name: string) => void;
}

const ProjectRow = memo(({
    project,
    index,
    onProjectClick,
    onToggleTasks,
    isExpanded,
    onCreateTask,
    formatDate,
    onDeleteProject,
    hideActions,
    hideTasks,
    deletedOnly,
    onRestoreProject,
}: ProjectRowProps) => {
    //console.log("🎨 [Render] ProjectRow");
    const {
        isDropdownOpen,
        dropdownPosition,
        buttonRef,
        dropdownRef,
        toggleDropdown,
        closeDropdown,
    } = useDropdown();

    const { isMember } = useRole();

    const ProjectIcon = useGetLibraryIcon(project?.icon);
    const TeamIcon = useGetTeamIcon(project?.team?.icon);

    const isHex = project?.status?.color?.startsWith("#");

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        closeDropdown();
        onDeleteProject(project?.id, project?.name);
    };

    const [isRestoring, setIsRestoring] = useState(false);

    const handleRestoreClick = async (e: React.MouseEvent) => {
        e.stopPropagation();
        closeDropdown();
        setIsRestoring(true);
        try {
            await onRestoreProject?.(project?.id, project?.name);
        } finally {
            setIsRestoring(false);
        }
    };

    return (
        <div key={project?.id}>
            <div
                onClick={(e) => !deletedOnly && onProjectClick(project?.id, e)}
                className={`grid ${hideActions ? "grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr]" : "grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr_60px]"} gap-4 px-6 py-3 border-b border-gray-200 transition-colors items-center ${
                    deletedOnly ? "cursor-default" : "cursor-pointer hover:bg-gray-50"
                } ${
                    index % 2 === 1 ? "bg-black/5" : ""
                }`}
            >
                {/* Name Column with Caret */}
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 flex items-center justify-center">
                        {!hideTasks && (project?.taskCount ?? 0) > 0 && (
                            <button
                                onClick={(e) => onToggleTasks(project?.name, e)}
                                className="task-toggle p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                                <FaCaretDown
                                    className={`w-3 h-3 text-gray-500 transition-transform ${
                                        isExpanded ? "" : "-rotate-90"
                                    }`}
                                />
                            </button>
                        )}
                    </div>
                    <div className="w-5 h-5 flex items-center justify-center">
                        {ProjectIcon ? (
                            React.createElement(ProjectIcon, { className: "w-5 h-5 text-blue-600" })
                        ) : (
                            <div className="w-5 h-5 bg-gray-100 rounded" />
                        )}
                    </div>
                    <span className="text-sm text-gray-950 truncate max-w-[200px]" title={project?.name}>
                        {project?.name}
                    </span>
                </div>

                {/* Team Column */}
                <div className="flex items-center gap-2">
                    {TeamIcon ? (
                        React.createElement(TeamIcon as React.FC<{ className?: string }>, {
                            className: "w-4 h-4 text-gray-500",
                        })
                    ) : (
                        <TeamsSVGComponent />
                    )}
                    <span className="text-sm text-gray-950 truncate">{project?.team?.name || "---"}</span>
                </div>

                {/* Priority Column */}
                <div className="text-sm text-gray-950 capitalize">{project?.priority}</div>

                {/* Leads Column */}
                <div className="flex items-center">
                    {project?.lead?.avatarUrl ? (
                        <Image
                            src={project?.lead?.avatarUrl}
                            alt={project?.lead?.displayName}
                            width={24}
                            height={24}
                            className="w-6 h-6 rounded-full"
                        />
                    ) : (
                        <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                            <UserIconSVGComponent className="w-4 h-4 text-gray-400" />
                        </div>
                    )}
                </div>

                {/* Members Column */}
                <div className="flex items-center -space-x-2">
                    {project?.assignees && project?.assignees?.length > 0 ? (
                        <>
                            {project?.assignees?.slice(0, 3).map((member) => (
                                <div
                                    key={member?.id}
                                    className="w-6 h-6 rounded-full border-2 border-white overflow-hidden bg-gray-100 flex items-center justify-center"
                                >
                                    {member?.avatarUrl ? (
                                        <Image
                                            src={member?.avatarUrl}
                                            alt={member?.displayName}
                                            width={24}
                                            height={24}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <UserIconSVGComponent className="w-4 h-4 text-gray-400" />
                                    )}
                                </div>
                            ))}
                            {project?.assignees?.length > 3 && (
                                <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[10px] font-medium text-gray-600">
                                    +{project?.assignees?.length - 3}
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                            <UserIconSVGComponent className="w-4 h-4 text-gray-400" />
                        </div>
                    )}
                </div>

                {/* Start Date Column */}
                <div className="flex items-center gap-2">
                    <CalenderDateSVGComponent />
                    <span className="text-sm text-gray-950 whitespace-nowrap">
                        {formatDate(project?.startDate)}
                    </span>
                </div>

                {/* End Date Column */}
                <div className="flex items-center gap-2">
                    <CalenderDateSVGComponent />
                    <span className="text-sm text-gray-950 whitespace-nowrap">
                        {formatDate(project?.endDate)}
                    </span>
                </div>

                {/* Status Column */}
                <div className="flex items-center gap-2">
                    <div
                        className={`w-3 h-3 rounded-full ${!isHex ? project?.status?.color : ""}`}
                        style={isHex ? { backgroundColor: project?.status?.color } : {}}
                    />
                    <span className="text-sm text-gray-950 truncate">{project?.status?.name}</span>
                </div>

                {/* Actions Column */}
                {!hideActions && (
                    <div className="actions-menu relative flex items-center justify-center">
                        {deletedOnly ? (
                            <button
                                onClick={handleRestoreClick}
                                disabled={isRestoring}
                                className={`p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-all flex items-center gap-2 group/restore ${isRestoring ? "opacity-70 cursor-not-allowed" : ""}`}
                                title={isRestoring ? "Restoring..." : "Restore Project"}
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
                                            <span>Archive Project</span>
                                        </button>
                                    </div>,
                                    document.body
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>

          
            {!hideTasks && isExpanded && (
                <ProjectTasks
                    projectId={project?.id}
                    projectName={project?.name}
                    projectIcon={project?.icon}
                    onToggleTasks={onToggleTasks}
                    onCreateTask={onCreateTask}
                />
            )}
        </div>
    );
});

ProjectRow.displayName = "ProjectRow";

export default ProjectRow;
