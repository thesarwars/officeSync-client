import { CiCircleList } from "react-icons/ci";
import { BsGrid } from "react-icons/bs";
import { LuChartGantt } from "react-icons/lu";
import FilterSVGComponent from "@/public/assets/dashboard-svg/Filter";
import SortSVGComponent from "@/public/assets/dashboard-svg/Sort";
import { useState } from "react";

import { TaskStatus } from "@/types/tasks/Tasks";

interface TaskToolbarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onStatusChange: (status: string) => void;
  currentStatus: string;
  onSortChange: (sort: string) => void;
  currentSort: string;
  statuses: TaskStatus[];
  // Gantt-specific props
  onTodayClick?: () => void;
  onMonthlyClick?: () => void;
  ganttViewMode?: "daily" | "monthly";
}

const TaskToolbar = ({
  activeView,
  onViewChange,
  onStatusChange,
  currentStatus,
  onSortChange,
  currentSort,
  statuses,
  onTodayClick,
  onMonthlyClick,
  ganttViewMode = "daily",
}: TaskToolbarProps) => {
  const views = [
    { id: "list", icon: CiCircleList, label: "List" },
    { id: "grid", icon: BsGrid, label: "Grid" },
    { id: "gantt", icon: LuChartGantt, label: "Gantt" },
  ];

  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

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
            <div className="relative">
              <button
                onClick={() => {
                  setShowSortDropdown(!showSortDropdown);
                  setShowFilterDropdown(false);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <SortSVGComponent color="#71717A" />
                <span className="text-sm font-medium text-gray-700">Sort</span>
              </button>
              {showSortDropdown && (
                <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
                    Name (A-Z)
                  </button>
                  <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
                    Name (Z-A)
                  </button>
                  <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
                    Date Created
                  </button>
                  <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
                    End Date
                  </button>
                </div>
              )}
            </div>

            {/* Today Button */}
            <button
              onClick={onTodayClick}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors border border-gray-200"
            >
              Today
            </button>

            {/* Monthly Button */}
            <button
              onClick={onMonthlyClick}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${ganttViewMode === "monthly"
                ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                : "text-gray-700 bg-white border-gray-200 hover:bg-gray-50"
                }`}
            >
              Monthly
            </button>
          </>
        )}

        {/* Default controls for List and Grid views */}
        {activeView !== "gantt" && (
          <>
            {/* Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowFilterDropdown(!showFilterDropdown);
                  setShowSortDropdown(false);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                title="Filter by Status"
              >
                <FilterSVGComponent color="#71717A" />
                <span className="text-sm font-medium text-gray-700">
                  {currentStatus === "All" ? "Filter" : currentStatus}
                </span>
              </button>
              {showFilterDropdown && (
                <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  <button
                    onClick={() => {
                      onStatusChange("All");
                      setShowFilterDropdown(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 ${currentStatus === "All" ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-700"}`}
                  >
                    All
                  </button>
                  {statuses?.map((status) => (
                    <button
                      key={status?.id}
                      onClick={() => {
                        onStatusChange(status?.name);
                        setShowFilterDropdown(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 ${currentStatus === status?.name ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-700"}`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: status?.color }}
                      ></span>
                      {status?.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowSortDropdown(!showSortDropdown);
                  setShowFilterDropdown(false);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                title="Sort Tasks"
              >
                <SortSVGComponent color="#71717A" />
                <span className="text-sm font-medium text-gray-700">
                  {(!currentSort || currentSort === "New to Old" || currentSort === "All") ? "Sort" : currentSort}
                </span>
              </button>
              {showSortDropdown && (
                <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  {["All", "Low", "Medium", "High", "New to Old", "Old to New"].map((option) => (
                    <button
                      key={option}
                      onClick={() => {
                        onSortChange(option);
                        setShowSortDropdown(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 ${currentSort === option ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-700"}`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
export default TaskToolbar;
