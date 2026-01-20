/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo, useRef, useCallback } from "react";
import GanttProjectsTaskList from "./gantt/GanttProjectsTaskList";
import GanttView from "@/components/shared/gantt/GanttView";
import ProjectListTable from "./ProjectListTable";
import ProjectBoard from "./ProjectBoard";
import { useGetAllProjectsQuery, useGetProjectGanttChartDataQuery, useUpdateProjectTaskDurationMutation, useUpdateProjectLabelEventMutation } from "@/lib/api/projectsApi";
import { useGetProjectStatusesQuery } from "@/lib/api/settingsApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ProjectToolbar from "./ProjectToolbar";
import { Project } from "@/types/projects/Projects";
import Pagination from "@/components/shared/Pagination/Pagination";

interface ProjectContentProps {
  activeView: string;
  onViewChange: (view: string) => void;
  ganttScrollToToday?: boolean;
  ganttViewMode?: "daily" | "monthly";
  onTodayClick?: () => void;
  onMonthlyClick?: () => void;
}

const ProjectContent = ({
  activeView,
  onViewChange,
  ganttScrollToToday = false,
  ganttViewMode = "daily",
  onTodayClick,
  onMonthlyClick,
}: ProjectContentProps) => {
  const [expandedProjects, setExpandedProjects] = useState<string[]>([]);
  const expandedProjectId = expandedProjects.length > 0 ? expandedProjects[0] : null;
  const ganttScrollContainerRef = useRef<HTMLDivElement>(null);

  // Filter and Sort State
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("New to Old");
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  // Data Fetching
  const { data: projects, isLoading: projectsLoading, error: projectsError } = useGetAllProjectsQuery({});
  const { data: statusesData, isLoading: statusesLoading } = useGetProjectStatusesQuery({});

  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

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

  const expandedProjectData = useMemo(() => {
    if (!expandedProjectId) return null;
    
    const project = paginatedProjects.find(p => p.id === expandedProjectId) || processedProjects.find(p => p.id === expandedProjectId);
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
  }, [expandedProjectId, processedProjects, paginatedProjects, ganttApiData]);

  const ganttData = useMemo(() => {
    if (!expandedProjectId) return undefined;
    
    // Check if the data belongs to the currently expanded project
    const isOurData = ganttApiData?.project?.id === expandedProjectId;
    
    return {
      projectId: expandedProjectId,
      tasks: isOurData ? (ganttApiData?.tasks || []) : []
    };
  }, [expandedProjectId, ganttApiData]);

  const onStatusFilterChange = useCallback((status: string) => {
    setStatusFilter(status);
    setPage(1);
  }, []);

  const onSortChange = useCallback((sort: string) => {
    setSortBy(sort);
    setPage(1);
  }, []);

  const onExpandChange = useCallback((ids: string[]) => {
    setExpandedProjects(ids);
  }, []);

  if (projectsLoading || statusesLoading) {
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
    <div className="space-y-4">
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

      {processedProjects?.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[400px] text-gray-500 bg-white rounded-lg">
          <p>No projects found matching your criteria.</p>
        </div>
      ) : (
        <>
          {activeView === "list" && (
            <div className="bg-white rounded-lg w-full overflow-x-auto h-full py-4">
              <div className="min-w-[850px]">
                <ProjectListTable projects={paginatedProjects as any} statuses={statuses as any} />
              </div>
            </div>
          )}

          {activeView === "grid" && (
            <div className="py-4">
              <ProjectBoard projects={processedProjects} statuses={statuses} />
            </div>
          )}

          {activeView === "gantt" && (
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div ref={ganttScrollContainerRef} className="overflow-x-auto h-[650px]">
                <div className="grid grid-cols-[280px_1fr] xl:grid-cols-[340px_1fr] h-full min-w-max">
                  <div className="overflow-hidden border-r border-gray-200">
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
                  <div className="overflow-hidden">
                    <GanttView
                      projectData={expandedProjectData}
                      scrollToToday={ganttScrollToToday}
                      viewMode={ganttViewMode}
                      externalScrollRef={ganttScrollContainerRef}
                      onUpdateTaskDuration={(params) => updateTaskDuration({ ...params, id: expandedProjectId! })}
                      onUpdateLabelEvent={(params) => updateLabelEvent({ ...params, id: expandedProjectId! })}
                      // Show loading if it's the first load OR if we're fetching and the data we have is stale
                      isLoading={ganttLoading || (ganttFetching && ganttApiData?.project?.id !== expandedProjectId)}
                      error={ganttError}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pagination Controls */}
          {activeView === "list" && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={processedProjects.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setPage}
              itemName="projects"
            />
          )}
        </>
      )}
    </div>
  );
};

export default ProjectContent;