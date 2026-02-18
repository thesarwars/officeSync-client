/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo, useState, useCallback } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttTaskList from "./gantt/GanttTaskList";
import GanttView from "@/components/shared/gantt/GanttView";
import TaskBoard from "./TasksGrid/TaskBoard";
import TaskTableList from "./TaskTableList";
import TaskToolbar from "./TaskToolbar";
import { useGetTaskStatusesQuery } from "@/lib/api/settingsApi";
import { useGetTaskGanttChartDataQuery, useUpdateTaskDurationInGanttMutation, useUpdateTaskLabelEventMutation, useDeleteTaskLabelEventMutation } from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import {  useTaskData } from "./TaskDataContext";
import { Task } from "@/types/tasks/Tasks";

interface TaskContentProps {
  activeView: string;
  onViewChange: (view: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  priorityFilter: string;
  onPriorityFilterChange: (priority: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  ganttScrollToToday?: boolean;
  ganttViewMode?: "daily" | "monthly";
  onTodayClick: () => void;
  onMonthlyClick: () => void;
  projectIdFromUrl?: string | null;
}


const TaskContentInternal = ({
  activeView,
  onViewChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  sortBy,
  onSortChange,
  ganttScrollToToday = false,
  ganttViewMode = "daily",
  onTodayClick,
  onMonthlyClick,
  projectIdFromUrl,
}: TaskContentProps) => {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isGanttSidebarOpen, setIsGanttSidebarOpen] = useState(true);
  const { tasksByStatus } = useTaskData();

  const { data: statusesData, isLoading: statusesLoading } = useGetTaskStatusesQuery({});
  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

  // Map UI sort options to API parameters
  const apiSort = useMemo(() => {
    const mapping: Record<string, { sortBy?: string; sortOrder?: string }> = {
      "New to Old": { sortBy: "createdAt", sortOrder: "desc" },
      "Old to New": { sortBy: "createdAt", sortOrder: "asc" },
      "Name (A-Z)": { sortBy: "name", sortOrder: "asc" },
      "Name (Z-A)": { sortBy: "name", sortOrder: "desc" },
      "Date Created": { sortBy: "createdAt", sortOrder: "desc" },
      "End Date": { sortBy: "endDate", sortOrder: "desc" },
    };
    return mapping[sortBy] || { sortBy: undefined, sortOrder: undefined };
  }, [sortBy]);

  // Filter statuses based on selected filter
  const filteredStatuses = useMemo(() => {
    if (statusFilter === "All" || activeView === "gantt") return statuses;
    return statuses?.filter((s: any) => s?.name === statusFilter);
  }, [statuses, statusFilter, activeView]);

  const allTasks = useMemo(() => {
    return Object.values(tasksByStatus).flatMap(s => s.data);
  }, [tasksByStatus]);

  const onTaskSelect = useCallback((taskId: string) => {
    setSelectedTaskId(taskId);
  }, []);

  // Fetch gantt data for the selected task
  const { 
    data: ganttApiData, 
    isLoading: ganttLoading, 
    isFetching: ganttFetching,
    error: ganttError 
  } = useGetTaskGanttChartDataQuery(
    selectedTaskId as string, // Task identifier is used for API
    { skip: !selectedTaskId }
  );

  const [updateTaskDuration] = useUpdateTaskDurationInGanttMutation();
  const [updateLabelEvent] = useUpdateTaskLabelEventMutation();
  const [deleteLabelEvent] = useDeleteTaskLabelEventMutation();

  const handleUpdateTaskDuration = useCallback((params: any) => {
    if (!selectedTaskId) return Promise.reject("No task selected");
    return updateTaskDuration({ ...params, id: selectedTaskId });
  }, [selectedTaskId, updateTaskDuration]);

  const handleUpdateLabelEvent = useCallback((params: any) => {
    if (!selectedTaskId) return Promise.reject("No task selected");
    return updateLabelEvent({ ...params, id: selectedTaskId });
  }, [selectedTaskId, updateLabelEvent]);

  const handleDeleteLabelEvent = useCallback(async (params: any) => {
    if (!selectedTaskId) {
      console.warn("No task selected for label event deletion");
      return; // Silently return instead of throwing to prevent UI breaks
    }
    await deleteLabelEvent({ ...params }).unwrap();
  }, [selectedTaskId, deleteLabelEvent]);

  const isOurData = ganttApiData?.tasks?.[0]?.taskId === selectedTaskId;

  const ganttData = useMemo(() => {
    if (!selectedTaskId || !ganttApiData || !allTasks) return null;
    
    const task = allTasks?.find((t: Task) => t?.id === selectedTaskId);
    if (!task) return null;

    return {
      project: {
        id: task?.id,
        name: task?.name,
        startDate: task?.startDate,
        endDate: task?.endDate,
        status: task?.status
      },
      tasks: isOurData ? (ganttApiData?.tasks || []) : [],
      labels: isOurData ? (ganttApiData?.labels || []) : []
    };
  }, [selectedTaskId, ganttApiData, allTasks, isOurData]);

  if (statusesLoading) {
    return <LoadingSpinner className="h-[400px]" />;
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <>
        {/* Fixed Toolbar */}
          <div className="flex-shrink-0 bg-gray-50 pb-4">
            <TaskToolbar
              activeView={activeView}
              onViewChange={onViewChange}
              onStatusChange={onStatusFilterChange}
              currentStatus={statusFilter}
              onPriorityChange={onPriorityFilterChange}
              currentPriority={priorityFilter}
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
                  <TaskTableList 
                    statuses={filteredStatuses} 
                    projectId={projectIdFromUrl || undefined}
                    sortBy={apiSort.sortBy}
                    sortOrder={apiSort.sortOrder}
                    priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
                  />
                </div>
              </div>
            </div>
          )}

          {activeView === "grid" && (
            <div className="flex-1 flex flex-col overflow-hidden min-h-0 bg-gray-50 pb-6 lg:pb-0">
              <div className="flex-1 min-h-0 pb-4">
                <TaskBoard 
                  statuses={filteredStatuses} 
                  projectId={projectIdFromUrl || undefined}
                  sortBy={apiSort.sortBy}
                  sortOrder={apiSort.sortOrder}
                  priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
                />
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
                    <GanttTaskList
                      statuses={statuses}
                      projectId={projectIdFromUrl || undefined}
                      sortBy={apiSort.sortBy}
                      sortOrder={apiSort.sortOrder}
                      priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
                      selectedTaskId={selectedTaskId}
                      onTaskSelect={onTaskSelect}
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
                      ganttData={ganttData}
                      scrollToToday={ganttScrollToToday}
                      viewMode={ganttViewMode}
                      onUpdateTaskDuration={handleUpdateTaskDuration}
                      onUpdateLabelEvent={handleUpdateLabelEvent}
                      onDeleteLabelEvent={handleDeleteLabelEvent}
                      isLoading={ganttLoading || (ganttFetching && !isOurData)}
                      error={ganttError}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
    </div>
  );
};

const TaskContent = (props: TaskContentProps) => {
  return <TaskContentInternal {...props} />;
};

export default TaskContent;
