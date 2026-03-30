/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, memo } from "react";
import { useGetTaskGanttChartDataQuery } from "@/lib/api/tasksApi";

interface TaskGanttQuerySubscriberProps {
  taskId: string;
  onDataReceived: (taskId: string, data: any, isLoading: boolean, error: any) => void;
}

/**
 * TaskGanttQuerySubscriber
 * 
 * A headless (non-rendering) component that handles exactly ONE 
 * useGetTaskGanttChartDataQuery call for a specific task ID.
 * 
 * This is the ONLY way to dynamically handle fetching data for 
 * multiple expanded tasks without violating React's Rules of Hooks.
 */
const TaskGanttQuerySubscriber = memo(({ 
  taskId, 
  onDataReceived 
}: TaskGanttQuerySubscriberProps) => {
  const { 
    data, 
    isLoading, 
    error 
  } = useGetTaskGanttChartDataQuery(taskId, {
    // We only skip if taskId is empty, otherwise this specific 
    // subscriber instance is responsible for this ID.
    skip: !taskId,
  });

  // Report status back to parent whenever it changes
  useEffect(() => {
    // Only report initial loading (isLoading) to the parent, not background fetching.
    // This prevents the "wait" cursor from appearing during updates / invalidations.
    onDataReceived(taskId, data || null, isLoading, error);
  }, [taskId, data, isLoading, error, onDataReceived]);

  return null;
});

TaskGanttQuerySubscriber.displayName = "TaskGanttQuerySubscriber";

export default TaskGanttQuerySubscriber;
