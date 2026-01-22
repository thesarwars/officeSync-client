/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo, useState, useCallback } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttTaskList from "./gantt/GanttTaskList";
import GanttView from "@/components/shared/gantt/GanttView";
import TaskBoard from "./TasksGrid/TaskBoard";
import TaskTableList from "./TaskTableList";
import TaskToolbar from "./TaskToolbar";
import { useGetTaskStatusesQuery } from "@/lib/api/settingsApi";
import { useGetAllTasksQuery, useGetTaskGanttChartDataQuery, useUpdateTaskDurationInGanttMutation, useUpdateTaskLabelEventMutation, useDeleteTaskLabelEventMutation } from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import Pagination from "@/components/shared/Pagination/Pagination";
import { Task } from "@/types/tasks/Tasks";

interface TaskContentProps {
  activeView: string;
  onViewChange: (view: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  ganttScrollToToday?: boolean;
  ganttViewMode?: "daily" | "monthly";
  onTodayClick: () => void;
  onMonthlyClick: () => void;
  projectIdFromUrl?: string | null;
}


const TaskContent = ({
  activeView,
  onViewChange,
  statusFilter,
  onStatusFilterChange,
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

  // Pagination State
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  // Data Fetching
  const queryParams = useMemo(() => {
    if (!projectIdFromUrl) return {};
    return { projectId: projectIdFromUrl };
  }, [projectIdFromUrl]);

  const { data: tasks, isLoading: tasksLoading, error: tasksError } = useGetAllTasksQuery(queryParams);
  const { data: statusesData, isLoading: statusesLoading } = useGetTaskStatusesQuery({});

  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

  // Filtering and Sorting Logic
  const filteredTasks = useMemo(() => {
    if (!tasks) return [];
    let filtered = [...tasks];

    // Status Filter
    if (statusFilter !== "All") {
      filtered = filtered.filter((t: Task) => t.status?.name === statusFilter);
    }

    // Sorting
    filtered.sort((a: Task, b: Task) => {
      const priorityOrder: { [key: string]: number } = { high: 3, medium: 2, low: 1 };

      if (sortBy === "New to Old") {
        return new Date(b.startDate || 0).getTime() - new Date(a.startDate || 0).getTime();
      }
      if (sortBy === "Old to New") {
        return new Date(a.startDate || 0).getTime() - new Date(b.startDate || 0).getTime();
      }
      if (sortBy === "High") {
        return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
      }
      if (sortBy === "Low") {
        return (priorityOrder[a.priority] || 0) - (priorityOrder[b.priority] || 0);
      }
      if (sortBy === "Medium") {
        const mediumSizedOrder: { [key: string]: number } = { medium: 3, high: 2, low: 1 };
        return (mediumSizedOrder[b.priority] || 0) - (mediumSizedOrder[a.priority] || 0);
      }
      return 0;
    });

    return filtered;
  }, [tasks, statusFilter, sortBy]);

  // Pagination Logic
  const paginatedTasks = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    return filteredTasks.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTasks, page]);

  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);


  const onTaskSelect = useCallback((taskId: string) => {
    setSelectedTaskId(taskId);
  }, []);

  // Fetch gantt data for the selected task
  const { 
    data: ganttApiData, 
    isLoading: ganttLoading, 
    error: ganttError 
  } = useGetTaskGanttChartDataQuery(
    selectedTaskId as string,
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

  const handleDeleteLabelEvent = useCallback((params: any) => {
    if (!selectedTaskId) return Promise.reject("No task selected");
    return deleteLabelEvent({ ...params });
  }, [selectedTaskId, deleteLabelEvent]);

  const ganttData = useMemo(() => {
    if (!selectedTaskId || !ganttApiData || !tasks) return null;
    
    // In TaskContent, the "project" in GanttProjectData is actually the task itself
    const task = tasks.find((t: Task) => t.id === selectedTaskId);
    if (!task) return null;

    return {
      project: {
        id: task.id,
        name: task.name,
        startDate: task.startDate,
        endDate: task.endDate,
        status: task.status
      },
      tasks: ganttApiData.tasks || [],
      labels: ganttApiData.labels || []
    };
  }, [selectedTaskId, ganttApiData, tasks]);

  if (tasksLoading || statusesLoading) {
    return <LoadingSpinner className="h-[400px]" />;
  }

  if (tasksError) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-red-500 bg-white rounded-lg">
        <p>Error loading tasks. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {filteredTasks?.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[400px] text-gray-500 bg-white rounded-lg">
          <p>No tasks found matching your criteria.</p>
        </div>
      ) : (
        <>
          {/* Fixed Toolbar */}
          <div className="flex-shrink-0 bg-gray-50 pb-4">
            <TaskToolbar
              activeView={activeView}
              onViewChange={onViewChange}
              onStatusChange={onStatusFilterChange}
              currentStatus={statusFilter}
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
                  <TaskTableList tasks={paginatedTasks} statuses={statuses} />
                </div>
              </div>

              <div className="mt-4 flex-shrink-0">
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  totalItems={filteredTasks.length}
                  itemsPerPage={itemsPerPage}
                  onPageChange={setPage}
                  itemName="tasks"
                />
              </div>
            </div>
          )}

          {activeView === "grid" && (
            <div className="flex-1 flex flex-col overflow-hidden min-h-0 bg-gray-50 pb-6 lg:pb-0">
              <div className="flex-1 min-h-0 pb-4">
                <TaskBoard tasks={filteredTasks} statuses={statuses} />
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
                      tasks={filteredTasks as Task[]}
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
                      projectData={ganttData}
                      scrollToToday={ganttScrollToToday}
                      viewMode={ganttViewMode}
                      onUpdateTaskDuration={handleUpdateTaskDuration}
                      onUpdateLabelEvent={handleUpdateLabelEvent}
                      onDeleteLabelEvent={handleDeleteLabelEvent}
                      isLoading={ganttLoading}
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

export default TaskContent;
