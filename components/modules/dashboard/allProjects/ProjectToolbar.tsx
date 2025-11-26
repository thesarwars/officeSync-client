import { CiCircleList } from "react-icons/ci";
import { BsGrid } from "react-icons/bs";
import { LuChartGantt } from "react-icons/lu";
import { LuFilter } from "react-icons/lu";
import { FaSort } from "react-icons/fa";

interface ProjectToolbarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onFilter: () => void;
  onSort: () => void;
  // Gantt-specific props
  onTodayClick?: () => void;
  onMonthlyClick?: () => void;
  ganttViewMode?: "daily" | "monthly";
}

const ProjectToolbar = ({
  activeView,
  onViewChange,
  onFilter,
  onSort,
  onTodayClick,
  onMonthlyClick,
  ganttViewMode = "daily",
}: ProjectToolbarProps) => {
  const views = [
    { id: "list", icon: CiCircleList, label: "List" },
    { id: "grid", icon: BsGrid, label: "Grid" },
    { id: "gantt", icon: LuChartGantt, label: "Gantt" },
  ];

  return (
    <div className="flex items-center justify-between mb-4">
      {/* View Toggle */}
      <div className="flex items-center gap-6">
        {views.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors ${activeView === id
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Gantt-specific controls */}
        {activeView === "gantt" && (
          <>
            {/* Sort Button */}
            <button
              onClick={onSort}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-white transition-colors"
            >
              <FaSort className="w-4 h-4" />
              <span>Sort</span>
            </button>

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
            <button
              onClick={onFilter}
              className="flex items-center gap-1 px-2 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-white transition-colors"
            >
              <LuFilter className="w-4 h-4" />
              <span>Filter</span>
            </button>

            <button
              onClick={onSort}
              className="flex items-center gap-1 px-2 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-white transition-colors"
            >
              <FaSort className="w-4 h-4" />
              <span>Sort</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ProjectToolbar;