import { useMemo, useState, useRef, useCallback } from "react";
import GanttTaskList from "./gantt/GanttTaskList";
import GanttView from "@/components/shared/gantt/GanttView";
import TaskBoard from "./TasksGrid/TaskBoard";
import TaskTableList from "./TaskTableList";
import { useGetAllTasksQuery, useGetTaskGanttChartDataQuery, useUpdateTaskDurationInGanttMutation, useUpdateTaskLabelEventMutation } from "@/lib/api/tasksApi";
import { useGetTaskStatusesQuery } from "@/lib/api/settingsApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import Pagination from "@/components/shared/Pagination/Pagination";
import { Task } from "@/types/tasks/Tasks";

interface TaskContentProps {
  activeView: string;
  onCreateTask: () => void;
  ganttScrollToToday?: boolean;
  ganttViewMode?: "daily" | "monthly";
  projectIdFromUrl?: string | null;
  statusFilter: string;
  sortBy: string;
}


const TaskContent = ({
  activeView,
  ganttScrollToToday = false,
  ganttViewMode = "daily",
  projectIdFromUrl,
  statusFilter,
  sortBy,
}: TaskContentProps) => {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const ganttScrollContainerRef = useRef<HTMLDivElement>(null);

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

  const ganttData = useMemo(() => {
    if (!selectedTaskId || !ganttApiData) return null;
    
    // In TaskContent, the "project" in GanttProjectData is actually the task itself
    const task = filteredTasks.find(t => t.id === selectedTaskId);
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
  }, [selectedTaskId, ganttApiData, filteredTasks]);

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
    <div className="space-y-4">

      {filteredTasks?.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[400px] text-gray-500 bg-white rounded-lg">
          <p>No tasks found matching your criteria.</p>
        </div>
      ) : (
        <>
          {activeView === "list" && (
            <div className="bg-white rounded-lg w-full overflow-x-auto h-full py-4 ">
              <div className="min-w-[850px]">
                <TaskTableList tasks={paginatedTasks} statuses={statuses} />
              </div>
            </div>
          )}

          {activeView === "list" && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={filteredTasks.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setPage}
              itemName="tasks"
            />
          )}

          {activeView === "grid" && (
            <div className="py-4">
              <TaskBoard tasks={filteredTasks} statuses={statuses} />
            </div>
          )}

          {activeView === "gantt" && (
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div ref={ganttScrollContainerRef} className="overflow-x-auto h-[650px]">
                <div className="grid grid-cols-[280px_1fr] xl:grid-cols-[340px_1fr] h-full min-w-max">
                  <div className="overflow-hidden border-r border-gray-200">
                    <GanttTaskList
                      tasks={filteredTasks as Task[]}
                      selectedTaskId={selectedTaskId}
                      onTaskSelect={onTaskSelect}
                    />
                  </div>
                  <div className="overflow-hidden">
                    <GanttView
                      projectData={ganttData}
                      scrollToToday={ganttScrollToToday}
                      viewMode={ganttViewMode}
                      externalScrollRef={ganttScrollContainerRef}
                      onUpdateTaskDuration={(params) => updateTaskDuration({ ...params, id: selectedTaskId! })}
                      onUpdateLabelEvent={(params) => updateLabelEvent({ ...params, id: selectedTaskId! })}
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
