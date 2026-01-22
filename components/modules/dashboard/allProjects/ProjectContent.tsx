/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo, useCallback } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttProjectsTaskList from "./gantt/GanttProjectsTaskList";
import GanttView from "@/components/shared/gantt/GanttView";
import ProjectListTable from "./ProjectListTable";
import ProjectBoard from "./ProjectBoard";
import { useGetAllProjectsQuery, useGetProjectGanttChartDataQuery, useUpdateProjectTaskDurationMutation, useUpdateProjectLabelEventMutation, useDeleteProjectLabelEventMutation } from "@/lib/api/projectsApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Project } from "@/types/projects/Projects";
import Pagination from "@/components/shared/Pagination/Pagination";
import ProjectToolbar from "./ProjectToolbar";

interface ProjectContentProps {
  activeView: string;
  ganttScrollToToday?: boolean;
  ganttViewMode?: "daily" | "monthly";
  statusFilter: string;
  sortBy: string;
  statuses: any[];
  onViewChange: (view: string) => void;
  onStatusFilterChange: (status: string) => void;
  onSortChange: (sort: string) => void;
  onTodayClick: () => void;
  onMonthlyClick: () => void;
 
}

const ProjectContent = ({
  activeView,
  ganttScrollToToday = false,
  ganttViewMode = "daily",
  statusFilter,
  sortBy,
  statuses,
  onViewChange,
  onStatusFilterChange,
  onSortChange,
  onTodayClick,
  onMonthlyClick,
}: ProjectContentProps) => {
  const [expandedProjects, setExpandedProjects] = useState<string[]>([]);
  const expandedProjectId = expandedProjects.length > 0 ? expandedProjects[0] : null;

  const [isGanttSidebarOpen, setIsGanttSidebarOpen] = useState(true);

  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  // Data Fetching
  const { data: projects, isLoading: projectsLoading, error: projectsError } = useGetAllProjectsQuery({});

  // Filtering and Sorting Logic
  const processedProjects = useMemo(() => {
    if (!projects) return [];
    let filtered = [...projects];

    // Status Filter
    if (statusFilter !== "All") {
      filtered = filtered?.filter((p: Project) => p.status?.name === statusFilter);
    }

    // Sorting
    filtered.sort((a: Project, b: Project) => {
      const priorityOrder: { [key: string]: number } = { high: 3, medium: 2, low: 1 };

      if (sortBy === "New to Old" || sortBy === "Date Created" || sortBy === "All") {
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
      if (sortBy === "Old to New") {
        return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
      }
      if (sortBy === "High") {
        return (priorityOrder[b.priority.toLowerCase()] || 0) - (priorityOrder[a.priority.toLowerCase()] || 0);
      }
      if (sortBy === "Low") {
        return (priorityOrder[a.priority.toLowerCase()] || 0) - (priorityOrder[b.priority.toLowerCase()] || 0);
      }
      if (sortBy === "Medium") {
        const mediumSizedOrder: { [key: string]: number } = { medium: 3, high: 2, low: 1 };
        return (mediumSizedOrder[b.priority.toLowerCase()] || 0) - (mediumSizedOrder[a.priority.toLowerCase()] || 0);
      }
      if (sortBy === "Name (A-Z)") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "Name (Z-A)") {
        return b.name.localeCompare(a.name);
      }
      if (sortBy === "End Date") {
        return new Date(a.endDate || 0).getTime() - new Date(b.endDate || 0).getTime();
      }
      return 0;
    });

    return filtered;
  }, [projects, statusFilter, sortBy]);

  // Pagination Logic
  const paginatedProjects = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    return processedProjects.slice(startIndex, startIndex + itemsPerPage);
  }, [processedProjects, page]);

  const totalPages = Math.ceil(processedProjects.length / itemsPerPage);

  // Fetch gantt data for the expanded project
  const { 
    data: ganttApiData, 
    isLoading: ganttLoading, 
    isFetching: ganttFetching,
    error: ganttError 
  } = useGetProjectGanttChartDataQuery(
    expandedProjectId as string,
    { skip: !expandedProjectId }
  );

  const [updateTaskDuration] = useUpdateProjectTaskDurationMutation();
  const [updateLabelEvent] = useUpdateProjectLabelEventMutation();
  const [deleteLabelEvent] = useDeleteProjectLabelEventMutation();

  const expandedProjectData = useMemo(() => {
    if (!expandedProjectId || !projects) return null;
    
    const project = projects.find((p: Project) => p.id === expandedProjectId);
    if (!project) return null;
    
    // Verify that the data from the API strictly matches the current project
    const isOurData = ganttApiData?.project?.id === expandedProjectId;
    const currentGanttData = isOurData ? ganttApiData : null;
    
    return {
      project: {
        id: project.id,
        name: project.name,
        startDate: project.startDate,
        endDate: project.endDate,
        status: project.status
      },
      tasks: currentGanttData?.tasks || [],
      labels: currentGanttData?.labels || []
    };
  }, [expandedProjectId, projects, ganttApiData]);

  const ganttData = useMemo(() => {
    if (!expandedProjectId) return undefined;
    
    // Check if the data belongs to the currently expanded project
    const isOurData = ganttApiData?.project?.id === expandedProjectId;
    
    return {
      projectId: expandedProjectId,
      tasks: isOurData ? (ganttApiData?.tasks || []) : []
    };
  }, [expandedProjectId, ganttApiData]);


  const onExpandChange = useCallback((ids: string[]) => {
    setExpandedProjects(ids);
  }, []);

  const handleUpdateTaskDuration = useCallback((params: any) => {
    if (!expandedProjectId) return Promise.reject("No project expanded");
    return updateTaskDuration({ ...params, id: expandedProjectId });
  }, [expandedProjectId, updateTaskDuration]);

  const handleUpdateLabelEvent = useCallback((params: any) => {
    if (!expandedProjectId) return Promise.reject("No project expanded");
    return updateLabelEvent({ ...params, id: expandedProjectId });
  }, [expandedProjectId, updateLabelEvent]);

  const handleDeleteLabelEvent = useCallback((params: any) => {
    if (!expandedProjectId) return Promise.reject("No project expanded");
    return deleteLabelEvent({ ...params });
  }, [expandedProjectId, deleteLabelEvent]);

  if (projectsLoading) {
    return <LoadingSpinner className="h-[400px]" />;
  }

  if (projectsError) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-red-500">
        <p>Error loading projects. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {processedProjects?.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[400px] text-gray-500 bg-white rounded-lg">
          <p>No projects found matching your criteria.</p>
        </div>
      ) : (
        <>
          {/* Fixed Toolbar */}
          <div className="flex-shrink-0 bg-gray-50 pb-4">
            <ProjectToolbar
              activeView={activeView}
              onViewChange={onViewChange}
              onStatusFilterChange={onStatusFilterChange}
              currentStatusFilter={statusFilter}
              onSortChange={onSortChange}
              currentSort={sortBy}
              statuses={statuses}
              onTodayClick={onTodayClick}
              onMonthlyClick={onMonthlyClick}
              ganttViewMode={ganttViewMode}
            />
          </div>

          {/* Scrollable Content Area */}
          {activeView === "list" && (
            <div className="flex-1 flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
              <div className="flex-1 bg-white rounded-lg overflow-auto">
                <div className="min-w-[850px] py-4">
                  <ProjectListTable projects={paginatedProjects as any} statuses={statuses as any} />
                </div>
              </div>
             
              {/* Pagination Controls */}
              <div className="mt-4 flex-shrink-0">
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  totalItems={processedProjects.length}
                  itemsPerPage={itemsPerPage}
                  onPageChange={setPage}
                  itemName="projects"
                />
              </div>
            </div>
          )}

          {activeView === "grid" && (
            <div className="flex-1 flex flex-col overflow-hidden min-h-0 bg-gray-50 pb-6 lg:pb-0">
              <div className="flex-1 min-h-0 pb-4">
                <ProjectBoard projects={processedProjects} statuses={statuses} />
              </div>
            </div>
          )}

          {activeView === "gantt" && (
            <div className="flex-1 overflow-hidden min-h-0 pb-6 lg:pb-0">
              <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
                {/* Gantt Header with Toggle */}
                <div className="flex-shrink-0 border-b border-gray-100 flex items-center px-4 py-2 xl:hidden">
                   <button 
                    onClick={() => setIsGanttSidebarOpen(!isGanttSidebarOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-all text-sm font-medium border border-gray-200"
                   >
                     {isGanttSidebarOpen ? <BsLayoutSidebarInset className="w-4 h-4" /> : <BsLayoutSidebar className="w-4 h-4" />}
                     <span>{isGanttSidebarOpen ? 'Hide List' : 'Show List'}</span>
                   </button>
                </div>
                
                <div className="flex-1 flex overflow-hidden min-h-0 relative">
                  <div 
                    className={`absolute xl:relative z-20 bg-white shadow-xl xl:shadow-none transition-all duration-300 ease-in-out border-r border-gray-200 h-full overflow-hidden ${
                      isGanttSidebarOpen ? "translate-x-0 w-[280px] xl:w-[340px]" : "-translate-x-full xl:translate-x-0 xl:w-0"
                    }`}
                  >
                    <GanttProjectsTaskList
                      projects={processedProjects as Project[]}
                      onExpandChange={onExpandChange}
                      expandedProjects={expandedProjects}
                      ganttData={ganttData}
                      // Show loading if it's the first load OR if we're fetching and the data we have is stale
                      isLoading={ganttLoading || (ganttFetching && ganttApiData?.project?.id !== expandedProjectId)}
                      error={ganttError}
                    />
                  </div>
                  
                  {/* Overlay for mobile when sidebar is open */}
                  {isGanttSidebarOpen && (
                    <div 
                      className="absolute inset-0 bg-black/20 z-10 xl:hidden animate-in fade-in duration-200"
                      onClick={() => setIsGanttSidebarOpen(false)}
                    />
                  )}

                  <div className="flex-1 h-full overflow-hidden">
                    <GanttView
                      projectData={expandedProjectData}
                      scrollToToday={ganttScrollToToday}
                      viewMode={ganttViewMode}
                      onUpdateTaskDuration={handleUpdateTaskDuration}
                      onUpdateLabelEvent={handleUpdateLabelEvent}
                      onDeleteLabelEvent={handleDeleteLabelEvent}
                      // Show loading if it's the first load OR if we're fetching and the data we have is stale
                      isLoading={ganttLoading || (ganttFetching && ganttApiData?.project?.id !== expandedProjectId)}
                      error={ganttError}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProjectContent;