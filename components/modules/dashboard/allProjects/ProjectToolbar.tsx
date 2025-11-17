import { CiCircleList } from "react-icons/ci";
import { BsGrid } from "react-icons/bs";
import { LuChartGantt } from "react-icons/lu";
import { LuFilter } from "react-icons/lu";
import { FaSort } from "react-icons/fa";
import { IoPersonAddOutline } from "react-icons/io5";

interface ProjectToolbarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onFilter: () => void;
  onSort: () => void;
  onShare: () => void;
}

const ProjectToolbar = ({
  activeView,
  onViewChange,
  onFilter,
  onSort,
  onShare,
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
            className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors ${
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

      {/* Action Buttons */}
      <div className="flex items-center ">
        <button
          onClick={onFilter}
          className="flex items-center gap-1 px-2 py-2   rounded-lg text-sm font-medium text-gray-700 hover:bg-white transition-colors "
        >
          <LuFilter className="w-4 h-4" />
          <span>Filter</span>
        </button>

        <button
          onClick={onSort}
          className="flex items-center gap-1 px-2 py-2    rounded-lg text-sm font-medium text-gray-700 hover:bg-white transition-colors"
        >
          <FaSort className="w-4 h-4" />
          <span>Sort</span>
        </button>

        <button
          onClick={onShare}
          className="flex items-center gap-1 px-2 py-2   rounded-lg text-sm font-medium text-gray-700 hover:bg-white transition-colors"
        >
          <IoPersonAddOutline className="w-5 h-5" />
          <span>Share</span>
        </button>
      </div>
    </div>
  );
};
export default ProjectToolbar;
