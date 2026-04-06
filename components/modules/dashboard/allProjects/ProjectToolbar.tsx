import React, { useMemo } from "react";
import { CiCircleList } from "react-icons/ci";
import { BsGrid } from "react-icons/bs";
import { LuChartGantt } from "react-icons/lu";
import Link from "next/link";
import ToolbarFilterDropdown, { StatusOption } from "@/components/shared/ToolbarFilterDropdown";
import ToolbarSortDropdown from "@/components/shared/ToolbarSortDropdown";
import FilterTags from "@/components/shared/FilterTags";
import { useRole } from "@/hooks/useRole";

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
  projectIdFromUrl?: string | null;
  deletedOnly?: boolean;
  onDeletedOnlyChange?: (deleted: boolean) => void;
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
  projectIdFromUrl,
  deletedOnly = false,
  onDeletedOnlyChange,
}: ProjectToolbarProps) => {
  const { isAdminOrOwner } = useRole();
  const views = useMemo(() => [
    { id: "list", icon: CiCircleList, label: "List" },
    { id: "grid", icon: BsGrid, label: "Grid" },
    { id: "gantt", icon: LuChartGantt, label: "Gantt" },
  ], []);

  const sortOptions = useMemo(() => ["New to Old", "Old to New", "Name (A-Z)", "Name (Z-A)"], []);

  return (
    <div className="mb-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* View Toggle - Horizontal Scroll on Mobile */}
        <div className="flex items-center gap-4 md:gap-6 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          {views?.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => onViewChange(id)}
              className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${
                activeView === id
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
              {/* All Projects Button */}
              {projectIdFromUrl && (
                <Link
                  href="/projects/gantt"
                  className="flex items-center gap-2 h-9 px-4 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
                  title="View All Projects"
                >
                  <span>All Projects</span>
                </Link>
              )}

              {/* Sort Dropdown for Gantt */}
              {!projectIdFromUrl && (
                <ToolbarSortDropdown
                  currentSort={currentSort}
                  onSortChange={(sort) => onSortChange?.(sort)}
                  options={sortOptions}
                />
              )}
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
                isDeleted={deletedOnly}
                onDeletedChange={onDeletedOnlyChange}
                showArchiveOption={isAdminOrOwner && activeView === "list"}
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

      <div className="flex justify-end mt-3">
        <FilterTags
          currentStatus={currentStatusFilter}
          onStatusRemove={() => onStatusFilterChange?.("All")}
          currentPriority={currentPriorityFilter}
          onPriorityRemove={() => onPriorityFilterChange?.("All")}
          isDeleted={activeView === "list" && deletedOnly}
          onDeletedRemove={() => onDeletedOnlyChange?.(false)}
          statuses={statuses}
        />
      </div>
    </div>
  );
};

export default ProjectToolbar;