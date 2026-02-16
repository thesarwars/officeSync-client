/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { DraggingTask, GanttData, TimelineRange } from "../types";
import { COLUMN_WIDTH, normalizeDate } from "./useGanttTimeline";

interface OptimisticUpdate {
  startTime: Date;
  endTime: Date;
}

const formatToApiDate = (date: Date, isEnd = false) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}T${isEnd ? "23:59:59.000Z" : "00:00:00.000Z"}`;
};

export const useGanttInteractions = (
  ganttData: GanttData | null,
  updateTaskDuration: (args: { id: string | number; taskId: string | number; data: any }) => Promise<any>,
  updateLabelEvent: (args: { id: string | number; labelId: string | number; eventId: string | number; data: any }) => Promise<any>,
  expandTimelineIfNeeded: (date: Date) => void,
  scrollContainerRef: React.RefObject<HTMLDivElement | null>,
  timelineRange: TimelineRange
) => {
  const [draggingTask, setDraggingTask] = useState<DraggingTask | null>(null);
  const [daysOffset, setDaysOffset] = useState(0);
  const [optimisticUpdates, setOptimisticUpdates] = useState<Map<string, OptimisticUpdate>>(new Map());
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  
  // Refs for tracking data across renders and in event listeners
  const lastSeenData = useRef<GanttData | null>(null);
  const lastTimelineStartRef = useRef<Date>(timelineRange.start);
  const currentTimelineStartRef = useRef<Date>(timelineRange.start);
  const isMounted = useRef(true);
  const draggingTaskRef = useRef<DraggingTask | null>(null);
  const daysOffsetRef = useRef(0);
  const previousScrollWidth = useRef<number>(0);
  const initialTimelineStartRef = useRef<Date | null>(null);
  
  // Animation Frame Refs for proper cancellation
  const autoScrollRafRef = useRef<number | null>(null);
  const interactionRafRef = useRef<number | null>(null);
  const ganttDataRef = useRef(ganttData);

  useEffect(() => {
    ganttDataRef.current = ganttData;
  }, [ganttData]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      const autoRaf = autoScrollRafRef.current;
      const interactionRaf = interactionRafRef.current;
      if (autoRaf !== null) {
        cancelAnimationFrame(autoRaf);
        autoScrollRafRef.current = null;
      }
      if (interactionRaf !== null) {
        cancelAnimationFrame(interactionRaf);
        interactionRafRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // track both current and previous to detect shifts in the loop
    lastTimelineStartRef.current = currentTimelineStartRef.current;
    currentTimelineStartRef.current = timelineRange.start;
  }, [timelineRange.start]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const draggingTask = draggingTaskRef.current;
    if (!draggingTask || !scrollContainerRef.current) return;

    // We store current mouse position in a ref to be used by the auto-scroll loop
    (draggingTask as any).currentClientX = e.clientX;

    const scrollDelta = scrollContainerRef.current.scrollLeft - draggingTask.initialScrollLeft;
    
    // Calculate the shift in timeline origin (pixels added/removed from the left)
    let originShiftPixels = 0;
    if (initialTimelineStartRef.current) {
        const currentStart = new Date(currentTimelineStartRef.current);
        currentStart.setHours(0, 0, 0, 0);
        const initialStart = new Date(initialTimelineStartRef.current);
        initialStart.setHours(0, 0, 0, 0);
        
        const diffDays = Math.round((currentStart.getTime() - initialStart.getTime()) / (1000 * 60 * 60 * 24));
        originShiftPixels = diffDays * COLUMN_WIDTH;
    }

    const deltaX = (e.clientX - draggingTask.startX) + scrollDelta - originShiftPixels;
    const offset = Math.round(deltaX / COLUMN_WIDTH);

    if (offset !== daysOffsetRef.current) {
      daysOffsetRef.current = offset;
      
      if (interactionRafRef.current !== null) cancelAnimationFrame(interactionRafRef.current);
      
      interactionRafRef.current = requestAnimationFrame(() => {
        if (!isMounted.current) return;
        setDaysOffset(offset);
        
        const newStart = new Date(draggingTask.initialStartTime);
        const newEnd = new Date(draggingTask.initialEndTime);

        if (draggingTask.type === "move") {
          newStart.setDate(newStart.getDate() + offset);
          newEnd.setDate(newEnd.getDate() + offset);
        } else if (draggingTask.type === "resize-start") {
          newStart.setDate(newStart.getDate() + offset);
          if (newStart >= newEnd) newStart.setDate(newEnd.getDate() - 1);
        } else if (draggingTask.type === "resize-end") {
          newEnd.setDate(newEnd.getDate() + offset);
          if (newEnd <= newStart) newEnd.setDate(newStart.getDate() + 1);
        }

        expandTimelineIfNeeded(newStart);
        expandTimelineIfNeeded(newEnd);
        
        interactionRafRef.current = null;
      });
    }
  }, [expandTimelineIfNeeded, scrollContainerRef]);

  const startAutoScrollLoop = useCallback(() => {
    const loop = () => {
      const draggingTask = draggingTaskRef.current;
      const container = scrollContainerRef.current;
      if (!isMounted.current || !draggingTask || !container) {
          autoScrollRafRef.current = null;
          return;
      }

      const clientX = (draggingTask as any).currentClientX;
      if (clientX === undefined) {
          autoScrollRafRef.current = requestAnimationFrame(loop);
          return;
      }

      // 1. Viewport Stability: If timeline expanded to the left, adjust scrollLeft to keep content stable
      // We use currentTimelineStartRef.current instead of timelineRange.start to avoid stale closure
      const startShiftDays = Math.round((lastTimelineStartRef.current.getTime() - currentTimelineStartRef.current.getTime()) / (1000 * 60 * 60 * 24));
      if (startShiftDays > 0) {
        container.scrollLeft += startShiftDays * COLUMN_WIDTH;
        if (draggingTaskRef.current) {
          draggingTaskRef.current.initialScrollLeft += startShiftDays * COLUMN_WIDTH;
        }
        // Update lastTimelineStartRef to current after applying shift so we don't repeat it
        lastTimelineStartRef.current = currentTimelineStartRef.current;
      }

      // 2. Proximity-based Auto-scrolling (Left and Right)
      const containerRect = container.getBoundingClientRect();
      const scrollThreshold = 100;
      const baseScrollSpeed = 25;
      const leftBound = containerRect.left + scrollThreshold;
      const rightBound = containerRect.right - scrollThreshold;
      
      let scrollAmount = 0;
      if (clientX > rightBound) {
        const intensity = Math.min(1.5, (clientX - rightBound) / scrollThreshold);
        scrollAmount = intensity * baseScrollSpeed;
      } else if (clientX < leftBound) {
        const intensity = Math.min(1.5, (leftBound - clientX) / scrollThreshold);
        scrollAmount = -intensity * baseScrollSpeed;
      }

      if (scrollAmount !== 0) {
        container.scrollLeft += scrollAmount;
        // Re-trigger offset calculation logic
        handleMouseMove({ clientX } as MouseEvent);
      }

      autoScrollRafRef.current = requestAnimationFrame(loop);
    };

    if (autoScrollRafRef.current === null) {
        autoScrollRafRef.current = requestAnimationFrame(loop);
    }
  }, [handleMouseMove, scrollContainerRef]);

  const isMatch = useCallback((serverStart: string | Date, serverEnd: string | Date, optimistic: OptimisticUpdate) => {
    const sStart = new Date(serverStart).getTime();
    const sEnd = new Date(serverEnd).getTime();
    const oStart = optimistic.startTime.getTime();
    const oEnd = optimistic.endTime.getTime();
    return Math.abs(sStart - oStart) < 1000 && Math.abs(sEnd - oEnd) < 1000;
  }, []);

  

  useEffect(() => {
    if (!ganttData || optimisticUpdates.size === 0) {
      lastSeenData.current = ganttData;
      return;
    }

    setOptimisticUpdates(prev => {
      const newMap = new Map(prev);
      let changed = false;

      // Create O(1) lookup maps for tasks
      const taskMap = new Map(ganttData.tasks.map(t => [t.taskId, t]));
      const lastTaskMap = new Map(lastSeenData.current?.tasks.map(t => [t.taskId, t]) || []);
      
      // Create O(1) lookup maps for label events
      const labelEventMap = new Map(
        ganttData.labels.flatMap(l => 
          l.events.map(e => [`${l.labelId}___${e.eventId}`, { label: l, event: e }])
        )
      );
      const lastLabelEventMap = new Map(
        (lastSeenData.current?.labels || []).flatMap(l => 
          l.events.map(e => [`${l.labelId}___${e.eventId}`, { label: l, event: e }])
        )
      );

      for (const [taskId, optimistic] of newMap.entries()) {
        const isLabel = taskId.includes("___");
        
        let currentServerStart: string | Date | undefined;
        let currentServerEnd: string | Date | undefined;
        let lastServerStart: string | Date | undefined;
        let lastServerEnd: string | Date | undefined;

        if (!isLabel) {
          // O(1) lookup instead of O(N)
          const task = taskMap.get(taskId);
          const lastTask = lastTaskMap.get(taskId);
          if (task) {
            currentServerStart = task.startTime;
            currentServerEnd = task.endTime;
          }
          if (lastTask) {
            lastServerStart = lastTask.startTime;
            lastServerEnd = lastTask.endTime;
          }
        } else {
          // O(1) lookup instead of O(N × M)
          const eventData = labelEventMap.get(taskId);
          const lastEventData = lastLabelEventMap.get(taskId);
          
          if (eventData) {
            currentServerStart = eventData.event.activeFrom;
            currentServerEnd = eventData.event.activeTo;
          }
          if (lastEventData) {
            lastServerStart = lastEventData.event.activeFrom;
            lastServerEnd = lastEventData.event.activeTo;
          }
        }

        if (currentServerStart && currentServerEnd) {
          if (isMatch(currentServerStart, currentServerEnd, optimistic)) {
            newMap.delete(taskId);
            changed = true;
            continue;
          }

          if (lastServerStart && lastServerEnd) {
            if (!isMatch(currentServerStart, currentServerEnd, { startTime: new Date(lastServerStart), endTime: new Date(lastServerEnd) })) {
              newMap.delete(taskId);
              changed = true;
            }
          }
        }
      }

      return changed ? newMap : prev;
    });

    lastSeenData.current = ganttData;
  }, [ganttData, optimisticUpdates, isMatch]);

  // const handleMouseDown = useCallback((e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel = false) => {
  //   e.stopPropagation();
    
  //   if (draggingTaskRef.current) return;

  //   const task = isLabel 
  //     ? projectDataRef.current?.labels.flatMap((l) => l.events.map((ev) => ({ ...ev, labelId: l.labelId, color: l.color, isLabel: true }))).find((ev) => `${ev.labelId}___${ev.eventId}` === taskId)
  //     : projectDataRef.current?.tasks.find((t) => t.taskId === taskId);

  //   if (!task || !scrollContainerRef.current) return;

  //   const initialDraggingState: DraggingTask = {
  //     taskId,
  //     isLabel,
  //     initialStartTime: normalizeDate(isLabel ? (task as any).activeFrom : (task as any).startTime),
  //     initialEndTime: normalizeDate(isLabel ? (task as any).activeTo : (task as any).endTime),
  //     type,
  //     startX: e.clientX,
  //     initialScrollLeft: scrollContainerRef.current.scrollLeft,
  //   };

  //   initialTimelineStartRef.current = new Date(currentTimelineStartRef.current);
  //   draggingTaskRef.current = initialDraggingState;
  //   daysOffsetRef.current = 0;
    
  //   setDraggingTask(initialDraggingState);
  //   setDaysOffset(0);

  //   (draggingTaskRef.current as any).currentClientX = e.clientX;
  //   startAutoScrollLoop();
  // }, [scrollContainerRef, startAutoScrollLoop]);
const handleMouseDown = useCallback((e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel = false) => {
  e.stopPropagation();
  
  if (draggingTaskRef.current || processingIds.has(taskId)) return;

  const task = isLabel 
    ? ganttDataRef.current?.labels.flatMap((l) => l.events.map((ev) => ({ ...ev, labelId: l.labelId, color: l.color, isLabel: true }))).find((ev) => `${ev.labelId}___${ev.eventId}` === taskId)
    : ganttDataRef.current?.tasks.find((t) => t.taskId === taskId);

  if (!task || !scrollContainerRef.current) return;


  const start = normalizeDate(isLabel ? (task as any).activeFrom : (task as any).startTime);
  const end = normalizeDate(isLabel ? (task as any).activeTo : (task as any).endTime);

  
    if (!start || !end) {
    console.error(`Cannot drag task ${taskId}: Invalid date format.`, { start, end });
    
    toast.error("Unable to move task", {
      description: "This task has invalid date values. Please verify the start and end dates.",
      duration: 4000,
    });
    
    return;
  }


  const initialDraggingState: DraggingTask = {
    taskId,
    isLabel,
    initialStartTime: start, 
    initialEndTime: end,     
    type,
    startX: e.clientX,
    initialScrollLeft: scrollContainerRef.current.scrollLeft,
  };

  initialTimelineStartRef.current = new Date(currentTimelineStartRef.current);
  draggingTaskRef.current = initialDraggingState;
  daysOffsetRef.current = 0;
  
  setDraggingTask(initialDraggingState);
  setDaysOffset(0);

  (draggingTaskRef.current as any).currentClientX = e.clientX;
  startAutoScrollLoop();
}, [scrollContainerRef, startAutoScrollLoop, processingIds]);
  const handleMouseUp = useCallback(async () => {
    const draggingTask = draggingTaskRef.current;
    if (!draggingTask) return;

    // Cleanup any pending frames
    if (interactionRafRef.current !== null) {
      cancelAnimationFrame(interactionRafRef.current);
      interactionRafRef.current = null;
    }
    if (autoScrollRafRef.current !== null) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }

    const offset = daysOffsetRef.current;
    const newStart = new Date(draggingTask.initialStartTime);
    const newEnd = new Date(draggingTask.initialEndTime);

    if (draggingTask.type === "move") {
      newStart.setDate(newStart.getDate() + offset);
      newEnd.setDate(newEnd.getDate() + offset);
    } else if (draggingTask.type === "resize-start") {
      newStart.setDate(newStart.getDate() + offset);
      if (newStart >= newEnd) newStart.setDate(newEnd.getDate() - 1);
    } else if (draggingTask.type === "resize-end") {
      newEnd.setDate(newEnd.getDate() + offset);
      if (newEnd <= newStart) newEnd.setDate(newStart.getDate() + 1);
    }

    const currentDraggingTask = { ...draggingTask };
    
    if (offset !== 0) {
      setOptimisticUpdates(prev => {
        const newMap = new Map(prev);
        newMap.set(currentDraggingTask.taskId, {
          startTime: newStart,
          endTime: newEnd,
        });
        return newMap;
      });
    }

    // Reset interaction refs and state
    draggingTaskRef.current = null;
    daysOffsetRef.current = 0;
    setDraggingTask(null);
    setDaysOffset(0);
    previousScrollWidth.current = 0;
    initialTimelineStartRef.current = null;

    if (offset !== 0 && ganttDataRef.current) {
        setProcessingIds(prev => new Set(prev).add(currentDraggingTask.taskId));
      try {
        if (!currentDraggingTask.isLabel) {
          const res = await updateTaskDuration({
            id: ganttDataRef.current?.project?.id,
            taskId: currentDraggingTask.taskId,
            data: {
              startTime: formatToApiDate(newStart),
              endTime: formatToApiDate(newEnd, true),
            },
          });

          if ((res as any)?.error) {
            throw new Error((res as any).error?.data?.message || "Failed to update task");
          }
          if (!isMounted.current) return;
          toast.success("Task updated");
        } else {
          const [labelId, eventId] = currentDraggingTask.taskId.split("___");
          
          const res = await updateLabelEvent({
            id: ganttDataRef.current?.project?.id,
            labelId,
            eventId,
            data: {
              activeFrom: formatToApiDate(newStart),
              activeTo: formatToApiDate(newEnd, true),
            },
          });

          if ((res as any)?.error) {
            throw new Error((res as any).error?.data?.message || "Failed to update label event");
          }
          if (!isMounted.current) return;
          toast.success("Label event updated");
        }
      } catch (error: any) {
        if (!isMounted.current) return;
        console.error("Failed to update duration:", error);
        setOptimisticUpdates(prev => {
          const newMap = new Map(prev);
          newMap.delete(currentDraggingTask.taskId);
          return newMap;
        });
        toast.error(error?.message || `Failed to update ${currentDraggingTask.isLabel ? "label event" : "task"}`);
      } finally {
          setProcessingIds(prev => {
              const newSet = new Set(prev);
              newSet.delete(currentDraggingTask.taskId);
              return newSet;
          });
      }
    }
  }, [updateTaskDuration, updateLabelEvent]);

  useEffect(() => {
    // Only attach if dragging is initiated
    const isDragging = draggingTask !== null;
    
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
      window.addEventListener("mouseup", handleMouseUp);
    }
    
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [draggingTask, handleMouseMove, handleMouseUp]);

  return {
    draggingTask,
    daysOffset,
    handleMouseDown,
    optimisticUpdates,
    processingIds,
  };
};
