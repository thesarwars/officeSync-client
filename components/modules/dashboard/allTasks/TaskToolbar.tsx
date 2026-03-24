import { useState, useCallback, useMemo } from "react";
import { CiCircleList } from "react-icons/ci";
import { BsGrid } from "react-icons/bs";
import { LuChartGantt } from "react-icons/lu";
import ToolbarFilterDropdown from "@/components/shared/ToolbarFilterDropdown";
import ToolbarSortDropdown from "@/components/shared/ToolbarSortDropdown";
import { useGetAllProjectsQuery, useGetProjectByIdQuery } from "@/lib/api/projectsApi";
import useDebounce from "@/hooks/useDebounce";
import { Project } from "@/types/projects/Projects";
import { TaskStatus } from "@/types/tasks/Tasks";

interface TaskToolbarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onStatusChange: (status: string) => void;
  currentStatus: string;
  onPriorityChange: (priority: string) => void;
  currentPriority: string;
  onSortChange: (sort: string) => void;
  currentSort: string;
  statuses: TaskStatus[];
  currentProject: string;
  onProjectChange: (projectId: string) => void;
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
  onPriorityChange,
  currentPriority,
  onSortChange,
  currentSort,
  statuses,
  currentProject,
  onProjectChange,
  // onTodayClick,
  // onMonthlyClick,
  // ganttViewMode = "daily",
}: TaskToolbarProps) => {
  const views = useMemo(() => [
    { id: "list", icon: CiCircleList, label: "List" },
    { id: "grid", icon: BsGrid, label: "Grid" },
    { id: "gantt", icon: LuChartGantt, label: "Gantt" },
  ], []);

  const sortOptions = useMemo(() => ["New to Old", "Old to New", "Name (A-Z)", "Name (Z-A)", "Date Created", "End Date"], []);
  const filterSortOptions = useMemo(() => ["New to Old", "Old to New", "Name (A-Z)", "Name (Z-A)"], []);

  // Projects pagination and search state
  const [projectSearch, setProjectSearch] = useState("");
  const [projectPage, setProjectPage] = useState(1);
  const debouncedProjectSearch = useDebounce(projectSearch, 600);

  const { data: projectsResponse, isFetching: isProjectsFetching } = useGetAllProjectsQuery({
    search: debouncedProjectSearch,
    page: projectPage,
    limit: 20
  });

  const [accumulatedProjects, setAccumulatedProjects] = useState<Project[]>([]);
  const [hasMoreProjects, setHasMoreProjects] = useState(true);

  // --- Previous State Trackers for render-phase sync ---
  const [prevProjectsResponse, setPrevProjectsResponse] = useState<Project[] | { data: Project[] } | null>(null);
  const [prevProjectPage, setPrevProjectPage] = useState(1);

  if (projectsResponse !== prevProjectsResponse || projectPage !== prevProjectPage) {
    setPrevProjectsResponse(projectsResponse);
    setPrevProjectPage(projectPage);

    if (projectsResponse) {
      const newItems = Array.isArray(projectsResponse.data) ? projectsResponse.data : 
                       (Array.isArray(projectsResponse) ? projectsResponse : []);
      
      setHasMoreProjects(newItems.length >= 20);
      setAccumulatedProjects(prev => {
        if (projectPage === 1) return newItems;
        const existingIds = new Set(prev.map(p => p.id));
        const filteredNew = newItems.filter((p: Project) => !existingIds.has(p.id));
        return [...prev, ...filteredNew];
      });
    }
  }

  const handleProjectSearch = useCallback((query: string) => {
    setProjectSearch((prevQuery) => {
      if (prevQuery !== query) {
        setProjectPage(1);
        setAccumulatedProjects([]);
      }
      return query;
    });
  }, []);

  const handleLoadMoreProjects = useCallback(() => {
    if (hasMoreProjects && !isProjectsFetching) {
      setProjectPage(prev => prev + 1);
    }
  }, [hasMoreProjects, isProjectsFetching]);

  // Fetch selected project details if it's not in the current list
  const { data: selectedProjectDetails } = useGetProjectByIdQuery(
    currentProject && currentProject !== "All" ? currentProject : "",
    { skip: !currentProject || currentProject === "All" }
  );

  const isWaitingForDebounce = projectSearch !== debouncedProjectSearch;

  const projectsMetadata = useMemo(() => ({
    items: accumulatedProjects,
    hasMore: hasMoreProjects,
    isFetching: isProjectsFetching || isWaitingForDebounce,
    handleSearch: handleProjectSearch,
    handleLoadMore: handleLoadMoreProjects,
    searchQuery: projectSearch,
    selectedProject: selectedProjectDetails?.data || selectedProjectDetails
  }), [accumulatedProjects, hasMoreProjects, isProjectsFetching, isWaitingForDebounce, handleProjectSearch, handleLoadMoreProjects, projectSearch, selectedProjectDetails]);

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
              currentSort={currentSort} // Assuming Gantt view might use same sort state or ignore it. The mockup shows "Sort".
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
              currentStatus={currentStatus}
              onStatusChange={onStatusChange}
              currentPriority={currentPriority}
              onPriorityChange={onPriorityChange}
              statuses={statuses}
              label="Filter"
              isTask={true}
              currentProject={currentProject}
              onProjectChange={onProjectChange}
              projects={projectsMetadata}
            />

            {/* Sort Dropdown */}
            <ToolbarSortDropdown
              currentSort={currentSort}
              onSortChange={onSortChange}
              options={filterSortOptions}
            />
          </>
        )}
      </div>
    </div>
  );
};
export default TaskToolbar;
