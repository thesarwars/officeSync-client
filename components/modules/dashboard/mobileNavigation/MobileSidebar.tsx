/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/public/assets/auth/brandLogo.png";
import ChevronDown from "@/public/assets/onboarding/select.png";
import MenuItem from "../sidebar/MenuItem";

// Dashboard SVG components
import GraphAssignSVGComponent from "@/public/assets/dashboard-svg/GraphAssign";
import InboxSVGComponent from "@/public/assets/dashboard-svg/Inbox";
import CalenderSVGComponent from "@/public/assets/dashboard-svg/Calender";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import TeamsSVGComponent from "@/public/assets/dashboard-svg/Teams";
import MembersSVGComponent from "@/public/assets/dashboard-svg/Members";
import NewProjectSVGComponent from "@/public/assets/dashboard-svg/NewProject";
import AllProjectSVGComponent from "@/public/assets/dashboard-svg/AllProjects";
import { IoSendOutline } from "react-icons/io5";

import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";

interface MobileSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onOpenCreateProject: () => void;
    projects: any[];
    isLoading: boolean;
    isError: boolean;
    pathname: string;
}

const MobileSidebar = ({
    isOpen,
    onClose,
    onOpenCreateProject,
    projects,
    isLoading,
    isError,
    pathname,
}: MobileSidebarProps) => {
    const truncateName = (name: string, limit: number = 18) => {
        return name.length > limit ? name.substring(0, limit) + "..." : name;
    };
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }

        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isOpen]);

    useEffect(() => {
        const handleEscapeKey = (event: KeyboardEvent) => {
            if (event.key === "Escape" && isOpen) {
                onClose();
            }
        };

        document.addEventListener("keydown", handleEscapeKey);
        return () => document.removeEventListener("keydown", handleEscapeKey);
    }, [isOpen, onClose]);

    const handleCreateProjectClick = () => {
        onOpenCreateProject();
        onClose();
    };

    return (
        <>
            {/* Overlay */}
            <div
                className={`fixed inset-0 bg-black/50 z-50 lg:hidden transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                onClick={onClose}
            />

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 h-full w-[280px] max-w-[80vw] bg-white z-60 lg:hidden transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                {/* Header */}
                <div className="h-16 px-4 flex items-center justify-between border-b border-gray-100">
                    <Image src={logo} alt="OfficeSync" width={120} height={40} priority />
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
                        aria-label="Close menu"
                    >
                        <X size={20} className="text-gray-600" />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="h-[calc(100%-4rem)] overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
                    <div className="px-4 py-4">
                        {/* Main Menu Items */}
                        <div className="flex flex-col gap-2 pb-4 border-b border-gray-200">
                            <MenuItem
                                IconComponent={GraphAssignSVGComponent}
                                label="Assigned to me"
                                href="/assigned"
                                isActive={pathname === "/assigned"}
                                isCollapsed={false}
                                onClick={onClose}
                            />
                            <MenuItem
                                IconComponent={InboxSVGComponent}
                                label="Inbox"
                                href="/inbox"
                                isActive={pathname === "/inbox"}
                                isCollapsed={false}
                                onClick={onClose}
                            />
                            <MenuItem
                                IconComponent={IoSendOutline}
                                label="Sent Items"
                                href="/sentitems"
                                isActive={pathname === "/sentitems"}
                                isCollapsed={false}
                                onClick={onClose}
                            />
                            <MenuItem
                                IconComponent={CalenderSVGComponent}
                                label="Calendar"
                                href="/calendar"
                                isActive={pathname === "/calendar"}
                                isCollapsed={false}
                                onClick={onClose}
                            />
                        </div>

                        {/* Core Space */}
                        <div className="pt-4 pb-4">
                            <div className="flex items-center gap-2 h-10 mb-2">
                                <span className="text-gray-600 text-sm font-medium">
                                    Core Space
                                </span>
                                <Image src={ChevronDown} alt="Expand" width={12} height={12} />
                            </div>
                            <div className="flex flex-col gap-2 pb-4 border-b border-gray-200">
                                <MenuItem
                                    IconComponent={TasksSVGComponent}
                                    label="Tasks"
                                    hasPlus
                                    href="/tasks"
                                    isActive={pathname === "/tasks"}
                                    isCollapsed={false}
                                    onClick={onClose}
                                />
                                <MenuItem
                                    IconComponent={TeamsSVGComponent}
                                    label="Teams"
                                    hasPlus
                                    href="/teams"
                                    isActive={pathname === "/teams"}
                                    isCollapsed={false}
                                    onClick={onClose}
                                />
                                <MenuItem
                                    IconComponent={MembersSVGComponent}
                                    label="Members"
                                    hasPlus
                                    href="/members"
                                    isActive={pathname === "/members"}
                                    isCollapsed={false}
                                    onClick={onClose}
                                />
                            </div>
                        </div>

                        {/* Projects */}
                        <div className="pt-0">
                            <div className="flex flex-col gap-2 pb-4">
                                <MenuItem
                                    IconComponent={NewProjectSVGComponent}
                                    label="New Project"
                                    isActive={false}
                                    isCollapsed={false}
                                    onClick={handleCreateProjectClick}
                                />
                                <MenuItem
                                    IconComponent={AllProjectSVGComponent}
                                    label="All Projects"
                                    href="/projects"
                                    isActive={pathname === "/projects"}
                                    isCollapsed={false}
                                    onClick={onClose}
                                />
                                
                                {isLoading ? (
                                    <div className="flex flex-col gap-3 pt-2">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="flex items-center gap-3 h-12 px-3 animate-pulse">
                                                <div className="w-6 h-6 bg-gray-200 rounded" />
                                                <div className="h-4 bg-gray-200 rounded w-3/4" />
                                            </div>
                                        ))}
                                    </div>
                                ) : isError ? (
                                    <div className="px-3 py-2 text-xs text-red-500">Error loading projects</div>
                                ) : projects?.length > 0 ? (
                                    projects?.map((project) => {
                                        const ProjectIcon = project?.icon ? getLibraryIcon(project?.icon) : null;
                                        const projectPath = `/project/${project?.id}`;
                                        return (
                                            <Link
                                                key={project?.id}
                                                href={projectPath}
                                                onClick={onClose}
                                            >
                                                <div
                                                    className={`flex items-center gap-2 h-12 px-3 cursor-pointer rounded-lg transition-colors ${pathname === projectPath
                                                        ? "bg-blue-50 text-blue-600"
                                                        : "hover:bg-gray-50 hover:text-gray-700 text-gray-500"
                                                        }`}
                                                >
                                                    <div className="w-6 h-6 flex items-center justify-center">
                                                        {ProjectIcon ? (
                                                            React.createElement(ProjectIcon, { className: "w-5 h-5" })
                                                        ) : (
                                                            <div className="w-5 h-5 bg-gray-200 rounded" />
                                                        )}
                                                    </div>
                                                    <span className="text-base truncate flex-1">
                                                        {truncateName(project?.name)}
                                                    </span>
                                                    <div className="w-6 h-6 flex items-center justify-end text-gray-500 hover:text-gray-700">
                                                        <span className="text-lg">+</span>
                                                    </div>
                                                </div>
                                            </Link>
                                        );
                                    })
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default MobileSidebar;
