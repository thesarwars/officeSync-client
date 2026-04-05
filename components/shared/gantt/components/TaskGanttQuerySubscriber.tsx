/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, memo, useRef } from "react";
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
    skip: !taskId,
  });

  // Initialize with undefined so the first useEffect run always syncs with the parent.
  const lastStatusRef = useRef<any>({ data: undefined, isLoading: undefined, error: undefined });

  useEffect(() => {
    const last = lastStatusRef.current;
    
    // Simple structural comparison to avoid spamming the parent.
    // RTK Query usually handles referential stability, but we add an extra layer of 
    // protection here.
    const isDataSame = last.data === data;
    const isLoadSame = last.isLoading === isLoading;
    const isErrSame  = last.error === error;

    if (!isDataSame || !isLoadSame || !isErrSame) {
      lastStatusRef.current = { data, isLoading, error };
      onDataReceived(taskId, data || null, isLoading, error);
    }
  }, [taskId, data, isLoading, error, onDataReceived]);

  return null;
});

TaskGanttQuerySubscriber.displayName = "TaskGanttQuerySubscriber";

export default TaskGanttQuerySubscriber;
