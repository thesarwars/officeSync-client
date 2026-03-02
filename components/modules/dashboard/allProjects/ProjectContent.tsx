/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo, useCallback, memo } from "react";
import ProjectListTable from "./ProjectListTable";
import ProjectBoard from "./ProjectBoard";
import { useGetProjectGanttChartDataQuery, useUpdateProjectTaskDurationMutation, useUpdateProjectLabelEventMutation, useDeleteProjectLabelEventMutation } from "@/lib/api/projectsApi";
import ProjectToolbar from "./ProjectToolbar";
import GanttTabContent from "./components/GanttTabContent";

interface ProjectContentProps {
  activeView: string;
  ganttScrollToToday?: boolean;
  ganttViewMode?: "daily" | "monthly";
  statusFilter: string;
  priorityFilter: string;
  sortBy: string;
  statuses: any[];
  isLoading?: boolean;
  onViewChange: (view: string) => void;
  onStatusFilterChange: (status: string) => void;
  onPriorityFilterChange: (priority: string) => void;
  onSortChange: (sort: string) => void;
  onTodayClick: () => void;
  onMonthlyClick: () => void;
}

const ProjectContentInternal = ({
  activeView,
  ganttScrollToToday = false,
  ganttViewMode = "daily",
  statusFilter,
  priorityFilter,
  sortBy,
  statuses,
  isLoading = false,
  onViewChange,
  onStatusFilterChange,
  onPriorityFilterChange,
  onSortChange,
  onTodayClick,
  onMonthlyClick,
}: ProjectContentProps) => {
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());
  const expandedProjectId = expandedProjects.size > 0 ? Array.from(expandedProjects)[0] : null;

  const [isGanttSidebarOpen, setIsGanttSidebarOpen] = useState(true);


  // Filtering and Sorting Logic
  // Filter statuses based on selected filter
  const filteredStatuses = useMemo(() => {
    if (statusFilter === "All" || activeView === "gantt") return statuses;
    return statuses?.filter(s => s?.name === statusFilter);
  }, [statuses, statusFilter, activeView]);

  // Map UI sort options to API parameters
  const apiSort = useMemo(() => {
    const mapping: Record<string, { sortBy?: string; sortOrder?: string }> = {
      "New to Old": { sortBy: "createdAt", sortOrder: "desc" },
      "Old to New": { sortBy: "createdAt", sortOrder: "asc" },
      "Name (A-Z)": { sortBy: "name", sortOrder: "asc" },
      "Name (Z-A)": { sortBy: "name", sortOrder: "desc" },
      // "Date Created": { sortBy: "createdAt", sortOrder: "desc" },
    };
    return mapping[sortBy] || { sortBy: undefined, sortOrder: undefined };
  }, [sortBy]);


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
 
  const ganttData = useMemo(() => {
    if (!expandedProjectId) return undefined;
    const isOurData = ganttApiData?.project?.id === expandedProjectId;
    return { projectId: expandedProjectId, tasks: isOurData ? (ganttApiData?.tasks || []) : [] };
  }, [expandedProjectId, ganttApiData]);

  const onToggleProject = useCallback((projectId: string) => {
    setExpandedProjects(prev => {
        const next = new Set(prev);
        if (next.has(projectId)) {
            next.delete(projectId);
        } else {
            next.clear(); // Gantt view: only one expanded project allowed
            next.add(projectId);
        }
        return next;
    });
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

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 bg-gray-50 pb-4">
        <ProjectToolbar
          activeView={activeView}
          onViewChange={onViewChange}
          onStatusFilterChange={onStatusFilterChange}
          currentStatusFilter={statusFilter}
          onPriorityFilterChange={onPriorityFilterChange}
          currentPriorityFilter={priorityFilter}
          onSortChange={onSortChange}
          currentSort={sortBy}
          statuses={statuses}
          onTodayClick={onTodayClick}
          onMonthlyClick={onMonthlyClick}
          ganttViewMode={ganttViewMode}
        />
      </div>

      {activeView === "list" && (
          <div className="flex-1 flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
              <div className="flex-1 bg-white rounded-lg overflow-auto">
                <div className="min-w-[850px] py-4">
                  <ProjectListTable
                    statuses={filteredStatuses as any}
                    sortBy={apiSort.sortBy}
                    sortOrder={apiSort.sortOrder}
                    priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
                    isLoading={isLoading}
                  />
                </div>
              </div>
          </div>
      )}

        {activeView === "grid" && (
          <div className="flex-1 flex flex-col overflow-hidden min-h-0 bg-gray-50 pb-6 lg:pb-0">
            <div className="flex-1 min-h-0 pb-4">
              <ProjectBoard
                statuses={filteredStatuses}
                sortBy={apiSort.sortBy}
                sortOrder={apiSort.sortOrder}
                priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
                isLoading={isLoading}
              />
            </div>
          </div>
        )}

      {activeView === "gantt" && (
          <GanttTabContent
            statusFilter={statusFilter}
            statuses={statuses}
            onToggleProject={onToggleProject}
            expandedProjects={expandedProjects}
            expandedProjectId={expandedProjectId}
            ganttData={ganttData}
            ganttApiData={ganttApiData}
            ganttLoading={ganttLoading}
            ganttFetching={ganttFetching}
            ganttError={ganttError}
            apiSort={apiSort}
            sortBy={sortBy}
            isGanttSidebarOpen={isGanttSidebarOpen}
            setIsGanttSidebarOpen={setIsGanttSidebarOpen}
            ganttScrollToToday={ganttScrollToToday}
            ganttViewMode={ganttViewMode}
            onUpdateTaskDuration={handleUpdateTaskDuration}
            onUpdateLabelEvent={handleUpdateLabelEvent}
            onDeleteLabelEvent={handleDeleteLabelEvent}
          />
      )}
    </div>
  );
};



const ProjectContent = memo((props: ProjectContentProps) => (
  <ProjectContentInternal {...props} />
));

ProjectContent.displayName = "ProjectContent";

export default ProjectContent;
