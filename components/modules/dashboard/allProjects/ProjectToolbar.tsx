import React, { useMemo } from "react";
import { CiCircleList } from "react-icons/ci";
import { BsGrid } from "react-icons/bs";
import { LuChartGantt } from "react-icons/lu";
import ToolbarFilterDropdown, { StatusOption } from "@/components/shared/ToolbarFilterDropdown";
import ToolbarSortDropdown from "@/components/shared/ToolbarSortDropdown";

interface ProjectToolbarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  // Dynamic filter/sort props
  onStatusFilterChange?: (status: string) => void;
  currentStatusFilter?: string;
  onPriorityFilterChange?: (priority: string) => void;
  currentPriorityFilter?: string;
  onSortChange?: (sort: string) => void;
  currentSort?: string;
  statuses?: StatusOption[];
  // Gantt-specific props
  onTodayClick?: () => void;
  onMonthlyClick?: () => void;
  ganttViewMode?: "daily" | "monthly";
}

const ProjectToolbar = ({
  activeView,
  onViewChange,
  onStatusFilterChange,
  currentStatusFilter = "All",
  onPriorityFilterChange,
  currentPriorityFilter = "All",
  onSortChange,
  currentSort = "Date Created",
  statuses = [],
  // onTodayClick,
  // onMonthlyClick,
  // ganttViewMode = "daily",
}: ProjectToolbarProps) => {
  const views = useMemo(() => [
    { id: "list", icon: CiCircleList, label: "List" },
    { id: "grid", icon: BsGrid, label: "Grid" },
    { id: "gantt", icon: LuChartGantt, label: "Gantt" },
  ], []);

  const sortOptions = useMemo(() => ["New to Old", "Old to New", "Name (A-Z)", "Name (Z-A)"], []);

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
      {/* View Toggle - Horizontal Scroll on Mobile */}
      <div className="flex items-center gap-4 md:gap-6 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
        {views?.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${activeView === id
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Action Buttons - Wrap on Mobile */}
      <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
        {/* Gantt-specific controls */}
        {activeView === "gantt" && (
          <>
            {/* Sort Dropdown for Gantt */}
            <ToolbarSortDropdown 
              currentSort={currentSort}
              onSortChange={(sort) => onSortChange?.(sort)}
              options={sortOptions} 
            />

            {/* Today Button */}
            {/* <button
              onClick={onTodayClick}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors border border-gray-200"
            >
              Today
            </button> */}

            {/* Monthly Button */}
            {/* <button
              onClick={onMonthlyClick}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${ganttViewMode === "monthly"
                ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                : "text-gray-700 bg-white border-gray-200 hover:bg-gray-50"
                }`}
            >
              Monthly
            </button> */}
          </>
        )}

        {/* Default controls for List and Grid views */}
        {activeView !== "gantt" && (
          <>
            {/* Filter Dropdown */}
            <ToolbarFilterDropdown
              currentStatus={currentStatusFilter}
              onStatusChange={(status) => onStatusFilterChange?.(status)}
              currentPriority={currentPriorityFilter}
              onPriorityChange={(priority) => onPriorityFilterChange?.(priority)}
              statuses={statuses}
              label="Filter"
            />

            {/* Sort Dropdown */}
            <ToolbarSortDropdown
              currentSort={currentSort}
              onSortChange={(sort) => onSortChange?.(sort)}
              options={sortOptions}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ProjectToolbar;