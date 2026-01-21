/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import AllProjectSVGComponent from "@/public/assets/dashboard-svg/AllProjects";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import FilterSVGComponent from "@/public/assets/dashboard-svg/Filter";
import SortSVGComponent from "@/public/assets/dashboard-svg/Sort";

interface AssignedToolbarProps {
    activeView: "projects" | "tasks";
    onViewChange: (view: "projects" | "tasks") => void;
    onStatusFilterChange: (status: string) => void;
    currentStatusFilter: string;
    onSortChange: (sort: string) => void;
    currentSort: string;
    statuses: any[];
}

const AssignedToolbar: React.FC<AssignedToolbarProps> = ({
    activeView,
    onViewChange,
    onStatusFilterChange,
    currentStatusFilter,
    onSortChange,
    currentSort,
    statuses,
}) => {
    const [showFilterDropdown, setShowFilterDropdown] = useState(false);
    const [showSortDropdown, setShowSortDropdown] = useState(false);

    const sortOptions = ["All", "Low", "Medium", "High", "New to Old", "Old to New"];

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
                {/* Filter Dropdown */}
                <div className="relative flex-1 sm:flex-none">
                    <button
                        onClick={() => {
                            setShowFilterDropdown(!showFilterDropdown);
                            setShowSortDropdown(false);
                        }}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                        <FilterSVGComponent color="#71717A" />
                        <span className="text-sm font-medium text-gray-700">
                            {currentStatusFilter === "All" ? "Filter" : currentStatusFilter}
                        </span>
                    </button>
                    {showFilterDropdown && (
                        <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10">
                            <button 
                                onClick={() => {
                                    onStatusFilterChange("All");
                                    setShowFilterDropdown(false);
                                }}
                                className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 ${currentStatusFilter === "All" ? "text-blue-600 font-medium" : "text-gray-700"}`}
                            >
                                All Status
                            </button>
                            {statuses?.map((status) => (
                                <button 
                                    key={status?.id}
                                    onClick={() => {
                                        onStatusFilterChange(status?.name);
                                        setShowFilterDropdown(false);
                                    }}
                                    className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 ${currentStatusFilter === status?.name ? "text-blue-600 font-medium" : "text-gray-700"}`}
                                >
                                    {status?.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Sort Dropdown */}
                <div className="relative flex-1 sm:flex-none">
                    <button
                        onClick={() => {
                            setShowSortDropdown(!showSortDropdown);
                            setShowFilterDropdown(false);
                        }}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                        <SortSVGComponent color="#71717A" />
                        <span className="text-sm font-medium text-gray-700">
                            {currentSort === "" || currentSort === "All" ? "Sort" : currentSort}
                        </span>
                    </button>
                    {showSortDropdown && (
                        <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10">
                            {sortOptions.map((option) => (
                                <button 
                                    key={option}
                                    onClick={() => {
                                        onSortChange(option);
                                        setShowSortDropdown(false);
                                    }}
                                    className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 ${currentSort === option ? "text-blue-600 font-medium" : "text-gray-700"}`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AssignedToolbar;
