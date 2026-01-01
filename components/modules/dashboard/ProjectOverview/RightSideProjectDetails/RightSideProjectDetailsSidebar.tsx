"use client";

import React from "react";
import { IoClose } from "react-icons/io5";
import RightSideProjectDetails from "./RightSideProjectDetails";
import { Project } from "@/types/projects/Projects";

interface RightSideProjectDetailsSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    project: Project;
}

const RightSideProjectDetailsSidebar: React.FC<RightSideProjectDetailsSidebarProps> = ({
    isOpen,
    onClose,
    project,
}) => {
    return (
        <>
            {/* Backdrop Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/15 z-40 transition-opacity duration-300 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div
                className={`fixed right-0 top-0 h-full w-full sm:w-[400px] bg-white z-50 shadow-xl overflow-y-auto transform transition-transform duration-300 ease-in-out lg:hidden ${isOpen ? "translate-x-0" : "translate-x-full"
                    }`}
            >
                {/* Header with Close Button */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
                    <h2 className="text-base font-semibold text-gray-900">Project Details</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <IoClose className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div >
                    <RightSideProjectDetails project={project} />
                </div>
            </div>
        </>
    );
};

export default RightSideProjectDetailsSidebar;
