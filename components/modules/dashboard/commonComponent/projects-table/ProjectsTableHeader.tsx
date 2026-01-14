"use client";
import React from "react";
import { GoArrowDown } from "react-icons/go";

interface ProjectsTableHeaderProps {
    hideActions?: boolean;
}

const ProjectsTableHeader: React.FC<ProjectsTableHeaderProps> = ({ hideActions }) => {
    return (
        <div className={`grid ${hideActions ? "grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr]" : "grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr_60px]"} gap-4 px-6 py-4 border-b border-gray-200`}>
            <div className="flex items-center gap-1 text-sm font-medium text-gray-950 pl-6 cursor-pointer hover:text-blue-600 transition-colors">
                Name
                <GoArrowDown className="w-4 h-4" />
            </div>
            <div className="text-sm font-medium text-gray-950">Team</div>
            <div className="text-sm font-medium text-gray-950">Priority</div>
            <div className="text-sm font-medium text-gray-950">Leads</div>
            <div className="text-sm font-medium text-gray-950">Members</div>
            <div className="text-sm font-medium text-gray-950">Start Date</div>
            <div className="text-sm font-medium text-gray-950">End Date</div>
            <div className="text-sm font-medium text-gray-950">Status</div>
            {!hideActions && <div className="text-sm font-medium text-gray-950">Actions</div>}
        </div>
    );
};

export default ProjectsTableHeader;
