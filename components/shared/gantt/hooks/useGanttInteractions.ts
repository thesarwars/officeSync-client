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

export const GANTT_INTERACTION_EVENT = "gantt-interaction-update";

export const useGanttInteractions = (
  ganttData: GanttData | null,
  updateTaskDuration: (args: { id: string | number; taskId: string | number; data: any }) => Promise<any>,
  updateLabelEvent: (args: { id: string | number; labelId: string | number; eventId: string | number; data: any }) => Promise<any>,
  expandTimelineIfNeeded: (date: Date) => void,
  getDateFromPosition: (pixelX: number) => Date,
  scrollContainerRef: React.RefObject<HTMLDivElement | null>,
  timelineRange: TimelineRange,
  taskMap: Map<string, any>,
  onInteractionSuccess?: (taskId: string) => void
) => {
  const [draggingTask, setDraggingTask] = useState<DraggingTask | null>(null);
  const [optimisticUpdates, setOptimisticUpdates] = useState<Map<string, OptimisticUpdate>>(new Map());
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  
  // Refs for tracking data across renders and in event listeners
  const lastSeenData = useRef<GanttData | null>(null);
  const lastTimelineStartRef = useRef<Date>(timelineRange.start);
  const currentTimelineStartRef = useRef<Date>(timelineRange.start);
  const isMounted = useRef(true);
  const draggingTaskRef = useRef<DraggingTask | null>(null);
  const daysOffsetRef = useRef(0);
  const accumulatedShiftPixelsRef = useRef(0);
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

    (draggingTask as any).currentClientX = e.clientX;

    // --- STABLE COORDINATE CALCULATION ---
    // Instead of re-mapping to Date every move, we calculate delta from initial position.
    // We adjust for any timeline origin shifts that happened during the drag.
    
    const currentScrollLeft = scrollContainerRef.current.scrollLeft;
    const scrollDelta = currentScrollLeft - draggingTask.initialScrollLeft;
    const mouseDeltaX = e.clientX - draggingTask.startX;
    
    // totalDelta = pixel change due to mouse move + pixel change due to scrolling - shift in origin
    const totalPixelDelta = mouseDeltaX + scrollDelta - accumulatedShiftPixelsRef.current;
    
    // Convert pixels to days
    const offset = Math.round(totalPixelDelta / COLUMN_WIDTH);

    if (offset !== daysOffsetRef.current) {
      daysOffsetRef.current = offset;
      
      if (interactionRafRef.current !== null) cancelAnimationFrame(interactionRafRef.current);
      
      interactionRafRef.current = requestAnimationFrame(() => {
        if (!isMounted.current) return;
        
        window.dispatchEvent(new CustomEvent(GANTT_INTERACTION_EVENT, {
          detail: {
            activeId: draggingTask.taskId,
            offset: offset,
            type: draggingTask.type,
            isLabel: draggingTask.isLabel
          }
        }));
        
        // Use numeric timestamps for arithmetic to avoid object allocation pressure
        const msPerDay = 86400000;
        const offsetMs = offset * msPerDay;
        
        let newStartMs = draggingTask.startTimeStamp;
        let newEndMs = draggingTask.endTimeStamp;

        if (draggingTask.type === "move") {
          newStartMs += offsetMs;
          newEndMs += offsetMs;
        } else if (draggingTask.type === "resize-start") {
          newStartMs += offsetMs;
          if (newStartMs >= newEndMs) newStartMs = newEndMs - msPerDay;
        } else if (draggingTask.type === "resize-end") {
          newEndMs += offsetMs;
          if (newEndMs <= newStartMs) newEndMs = newStartMs + msPerDay;
        }

        expandTimelineIfNeeded(new Date(newStartMs));
        expandTimelineIfNeeded(new Date(newEndMs));
        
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

      // 1. Viewport Stability and Coordinate Correction: 
      // If timeline expanded to the left, adjust scrollLeft to keep content stable
      // AND adjust our accumulatedShiftPixelsRef to keep the drag coordinate perfectly stationary
      const startShiftDays = Math.round((lastTimelineStartRef.current.getTime() - currentTimelineStartRef.current.getTime()) / (1000 * 60 * 60 * 24));
      if (startShiftDays > 0) {
        const addedPixels = startShiftDays * COLUMN_WIDTH;
        container.scrollLeft += addedPixels;
        accumulatedShiftPixelsRef.current += addedPixels;
        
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

 
  const handleMouseDown = useCallback((e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel = false) => {
  e.stopPropagation();
  
  if (draggingTaskRef.current || processingIds.has(taskId)) return;

  const task = taskMap.get(taskId);

  if (!task || !scrollContainerRef.current) return;

  const start = normalizeDate(isLabel ? (task as any).event.activeFrom : (task as any).startTime);
  const end = normalizeDate(isLabel ? (task as any).event.activeTo : (task as any).endTime);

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
    startTimeStamp: start.getTime(),
    endTimeStamp: end.getTime(),
    type,
    startX: e.clientX,
    initialScrollLeft: scrollContainerRef.current.scrollLeft,
  };

  initialTimelineStartRef.current = new Date(currentTimelineStartRef.current);
  draggingTaskRef.current = initialDraggingState;
  daysOffsetRef.current = 0;
  accumulatedShiftPixelsRef.current = 0;
  
  setDraggingTask(initialDraggingState);

  (draggingTaskRef.current as any).currentClientX = e.clientX;
  startAutoScrollLoop();
}, [scrollContainerRef, startAutoScrollLoop, processingIds, taskMap]);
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
    // Use numeric timestamps for calculations
    const msPerDay = 86400000;
    const offsetMs = offset * msPerDay;
    const newStart = new Date(draggingTask.startTimeStamp + offsetMs);
    const newEnd = new Date(draggingTask.endTimeStamp + offsetMs);

    if (draggingTask.type === "resize-start") {
        newEnd.setTime(draggingTask.endTimeStamp);
        if (newStart >= newEnd) newStart.setTime(newEnd.getTime() - msPerDay);
    } else if (draggingTask.type === "resize-end") {
        newStart.setTime(draggingTask.startTimeStamp);
        if (newEnd <= newStart) newEnd.setTime(newStart.getTime() + msPerDay);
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

    // Reset interaction state early for UI responsiveness
    setDraggingTask(null);

    try {
      if (offset !== 0 && ganttDataRef.current) {
        setProcessingIds(prev => new Set(prev).add(currentDraggingTask.taskId));
        
        const res = !currentDraggingTask.isLabel 
          ? await updateTaskDuration({
              id: ganttDataRef.current?.project?.id,
              taskId: currentDraggingTask.taskId,
              data: {
                startTime: formatToApiDate(newStart),
                endTime: formatToApiDate(newEnd, true),
              },
            })
          : await updateLabelEvent({
              id: ganttDataRef.current?.project?.id,
              labelId: currentDraggingTask.taskId.split("___")[0],
              eventId: currentDraggingTask.taskId.split("___")[1],
              data: {
                activeFrom: formatToApiDate(newStart),
                activeTo: formatToApiDate(newEnd, true),
              },
            });

        if ((res as any)?.error) {
          throw new Error((res as any).error?.data?.message || "Failed to update");
        }
        
        toast.success(`${currentDraggingTask.isLabel ? "Label event" : "Task"} updated`);
        onInteractionSuccess?.(currentDraggingTask.taskId);
      }
    } catch (error: any) {
      console.error("Interaction failed:", error);
      setOptimisticUpdates(prev => {
        const newMap = new Map(prev);
        newMap.delete(currentDraggingTask.taskId);
        return newMap;
      });
      toast.error(error?.message || "Update failed");
    } finally {
      // GUARANTEED CLEANUP
      draggingTaskRef.current = null;
      daysOffsetRef.current = 0;
      accumulatedShiftPixelsRef.current = 0;
      initialTimelineStartRef.current = null;
      setProcessingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(currentDraggingTask.taskId);
        return newSet;
      });
    }
  }, [updateTaskDuration, updateLabelEvent, onInteractionSuccess]);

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
    handleMouseDown,
    optimisticUpdates,
    processingIds,
  };
};
