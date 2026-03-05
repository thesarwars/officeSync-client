/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { memo, useMemo, useState, useCallback } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttTaskList from "../gantt/GanttTaskList";
import { useTaskDataStore } from "../TaskDataContext";
import { Task } from "@/types/tasks/Tasks";
import { 
  useGetTaskGanttChartDataQuery, 
  useUpdateTaskDurationInGanttMutation, 
  useUpdateTaskLabelEventMutation, 
  useDeleteTaskLabelEventMutation 
} from "@/lib/api/tasksApi";

interface GanttTabContentProps {
  statuses: any[];
  projectId?: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
  ganttScrollToToday: boolean;
  ganttViewMode: "daily" | "monthly";
}

const GanttTabContent = memo(({
  statuses,
  projectId,
  sortBy,
  sortOrder,
  priorityFilter,
  ganttScrollToToday,
  ganttViewMode,
}: GanttTabContentProps) => {
   //console.log("🎨 [Render] GanttTabContent");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isGanttSidebarOpen, setIsGanttSidebarOpen] = useState(true);

  // Subscribe to task data only here - prevents top-level re-render cascade
  const { tasksByStatus } = useTaskDataStore();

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

  const handleDeleteLabelEvent = useCallback(async (params: any) => {
    if (!selectedTaskId) return;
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

  return (
    <div className="flex-1 overflow-hidden min-h-0 pb-6 lg:pb-0">
      <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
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
                isGanttSidebarOpen ? "translate-x-0 w-[240px] xl:w-[280px]" : "-translate-x-full xl:translate-x-0 xl:w-0"
              }`}
            >
              <GanttTaskList
                statuses={statuses}
                projectId={projectId}
                sortBy={sortBy}
                sortOrder={sortOrder}
                priorityFilter={priorityFilter}
                selectedTaskId={selectedTaskId}
                onTaskSelect={onTaskSelect}
              />
            </div>
          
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
  );
});

GanttTabContent.displayName = "GanttTabContent";

export default GanttTabContent;
