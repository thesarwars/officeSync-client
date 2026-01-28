/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import AllProjectSVGComponent from "@/public/assets/dashboard-svg/AllProjects";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import ToolbarFilterDropdown from "@/components/shared/ToolbarFilterDropdown";
import ToolbarSortDropdown from "@/components/shared/ToolbarSortDropdown";

interface AssignedToolbarProps {
    activeView: "projects" | "tasks";
    onViewChange: (view: "projects" | "tasks") => void;
    onStatusFilterChange: (status: string) => void;
    currentStatusFilter: string;
    onPriorityFilterChange: (priority: string) => void;
    currentPriorityFilter: string;
    onSortChange: (sort: string) => void;
    currentSort: string;
    statuses: any[];
}

const AssignedToolbar: React.FC<AssignedToolbarProps> = ({
    activeView,
    onViewChange,
    onStatusFilterChange,
    currentStatusFilter,
    onPriorityFilterChange,
    currentPriorityFilter,
    onSortChange,
    currentSort,
    statuses,
}) => {
    const sortOptions = ["New to Old", "Old to New", "Name (A-Z)", "Name (Z-A)"];

    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
            {/* Left Side - Tabs */}
            <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto w-full sm:w-auto">
                <button
                    onClick={() => onViewChange("projects")}
                    className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${activeView === "projects"
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-gray-600 hover:text-gray-900"
                        }`}
                >
                    <AllProjectSVGComponent
                        color={activeView === "projects" ? "#2563EB" : "#71717A"}
                    />
                    <span>Projects</span>
                </button>
                <button
                    onClick={() => onViewChange("tasks")}
                    className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${activeView === "tasks"
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-gray-600 hover:text-gray-900"
                        }`}
                >
                    <TasksSVGComponent
                        color={activeView === "tasks" ? "#2563EB" : "#71717A"}
                    />
                    <span>Tasks</span>
                </button>
            </div>

            {/* Right Side - Filter and Sort */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
                <ToolbarFilterDropdown
                    currentStatus={currentStatusFilter}
                    onStatusChange={onStatusFilterChange}
                    currentPriority={currentPriorityFilter}
                    onPriorityChange={onPriorityFilterChange}
                    statuses={statuses}
                    label="Filter"
                />

                <ToolbarSortDropdown
                    currentSort={currentSort}
                    onSortChange={onSortChange}
                    options={sortOptions}
                />
            </div>
        </div>
    );
};

export default AssignedToolbar;
