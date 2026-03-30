/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { DraggingTask, GanttData, TimelineRange } from "../types";
import { COLUMN_WIDTH, normalizeDate } from "./useGanttTimeline";

interface OptimisticUpdate {
  startTime: Date;
  endTime: Date;
}

const formatToApiDate = (date: Date, isEnd = false) => {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}T${isEnd ? "23:59:59.000Z" : "00:00:00.000Z"}`;
};

export const GANTT_INTERACTION_EVENT = "gantt-interaction-update";

/**
 * Dispatched to notify a SINGLE row of its loading / optimistic-update state.
 * Payload: { id, isUpdating, optimisticUpdate? }
 * Rows listen for this and mutate their own DOM — no React state, no parent re-render.
 */
export const GANTT_ROW_STATUS_EVENT = "gantt-row-status";

export interface GanttRowStatusDetail {
  id: string;
  isUpdating: boolean;
  /** Present when a new optimistic position should be applied to the bar */
  optimisticUpdate?: OptimisticUpdate | null;
  /** Absolute coordinates to bypass stale getPosition in rows during loading */
  left?: number;
  width?: number;
}

const dispatchRowStatus = (detail: GanttRowStatusDetail) => {
  window.dispatchEvent(new CustomEvent<GanttRowStatusDetail>(GANTT_ROW_STATUS_EVENT, { detail }));
};

export const useGanttInteractions = (
  ganttData: GanttData | null,
  updateTaskDuration: (args: { id: string | number; taskId: string | number; data: { startTime?: string; endTime?: string } }) => Promise<any>,
  expandTimelineIfNeeded: (dates: (Date | number | string)[]) => void,
  scrollContainerRef: React.RefObject<HTMLDivElement | null>,
  timelineRange: TimelineRange,
  taskMap: Map<string, any>,
  onInteractionSuccess?: (taskId: string) => void
) => {
  const optimisticUpdatesRef = useRef<Map<string, OptimisticUpdate>>(new Map());
  const processingIdsRef     = useRef<Set<string>>(new Set());

  // ── Refs ─────────────────────────────────────────────────────────────────────
  const ganttDataRef              = useRef(ganttData);
  const lastTimelineStartRef      = useRef<Date>(timelineRange.start);
  const currentTimelineStartRef   = useRef<Date>(timelineRange.start);
  const isMounted                 = useRef(true);
  const draggingTaskRef           = useRef<DraggingTask | null>(null);
  const taskMapRef                = useRef(taskMap);
  const daysOffsetRef             = useRef(0);
  const accumulatedShiftPixelsRef = useRef(0);
  const initialTimelineStartRef   = useRef<Date | null>(null);
  const expandTimelineRef         = useRef(expandTimelineIfNeeded);
  const timelineRangeRef          = useRef(timelineRange);

  // Animation Frame Refs
  const autoScrollRafRef   = useRef<number | null>(null);
  const interactionRafRef  = useRef<number | null>(null);

  // Keep latest values in refs to avoid stale closures in event listeners
  useEffect(() => { ganttDataRef.current = ganttData; }, [ganttData]);
  useEffect(() => { expandTimelineRef.current = expandTimelineIfNeeded; }, [expandTimelineIfNeeded]);
  useEffect(() => { timelineRangeRef.current = timelineRange; }, [timelineRange]);
  useEffect(() => { taskMapRef.current = taskMap; }, [taskMap]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (autoScrollRafRef.current !== null) cancelAnimationFrame(autoScrollRafRef.current);
      if (interactionRafRef.current !== null) cancelAnimationFrame(interactionRafRef.current);
    };
  }, []);

  useEffect(() => {
    lastTimelineStartRef.current    = currentTimelineStartRef.current;
    currentTimelineStartRef.current = timelineRange.start;
  }, [timelineRange.start]);

  // ── handleMouseMove ───────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const draggingTaskInfo = draggingTaskRef.current;
    if (!draggingTaskInfo || !scrollContainerRef.current) return;

    (draggingTaskInfo as any).currentClientX = e.clientX;

    const hasCrossedThreshold = !!(draggingTaskInfo as any).__dragStarted;
    if (!hasCrossedThreshold) {
      const dist = Math.abs(e.clientX - draggingTaskInfo.startX);
      if (dist > 5) {
        (draggingTaskInfo as any).__dragStarted = true;
        window.dispatchEvent(new CustomEvent(GANTT_INTERACTION_EVENT, {
          detail: {
            activeId: draggingTaskInfo.taskId,
            offset:   0,
            type:     draggingTaskInfo.type,
            phase:    "dragStart",
          }
        }));
      }
      return;
    }

    const currentScrollLeft = scrollContainerRef.current.scrollLeft;
    const scrollDelta      = currentScrollLeft - draggingTaskInfo.initialScrollLeft;
    const mouseDeltaX      = e.clientX - draggingTaskInfo.startX;
    const totalPixelDelta  = mouseDeltaX + scrollDelta - accumulatedShiftPixelsRef.current;
    const offset           = Math.round(totalPixelDelta / COLUMN_WIDTH);

    if (offset !== daysOffsetRef.current) {
      daysOffsetRef.current = offset;

      if (interactionRafRef.current !== null) cancelAnimationFrame(interactionRafRef.current);

      interactionRafRef.current = requestAnimationFrame(() => {
        if (!isMounted.current) return;

        window.dispatchEvent(new CustomEvent(GANTT_INTERACTION_EVENT, {
          detail: {
            activeId: draggingTaskInfo.taskId,
            offset,
            type:     draggingTaskInfo.type,
          }
        }));

        const msPerDay   = 86400000;
        const offsetMs   = offset * msPerDay;
        let newStartMs   = draggingTaskInfo.startTimeStamp;
        let newEndMs     = draggingTaskInfo.endTimeStamp;

        if (draggingTaskInfo.type === "move") {
          newStartMs += offsetMs;
          newEndMs   += offsetMs;
        } else if (draggingTaskInfo.type === "resize-start") {
          newStartMs += offsetMs;
          if (newStartMs >= newEndMs) newStartMs = newEndMs - msPerDay;
        } else if (draggingTaskInfo.type === "resize-end") {
          newEndMs += offsetMs;
          if (newEndMs <= newStartMs) newEndMs = newStartMs + msPerDay;
        }

        const THRESHOLD_MS = 2 * 86400000;
        const isNearStart = newStartMs < timelineRangeRef.current.start.getTime() + THRESHOLD_MS;
        const isNearEnd   = newEndMs   > timelineRangeRef.current.end.getTime()   - THRESHOLD_MS;

        if (isNearStart || isNearEnd) {
          expandTimelineRef.current([new Date(newStartMs), new Date(newEndMs)]);
        }

        interactionRafRef.current = null;
      });
    }
  }, [scrollContainerRef]);

  // ── Auto-scroll loop ──────────────────────────────────────────────────────────
  const startAutoScrollLoop = useCallback(() => {
    const loop = () => {
      const task      = draggingTaskRef.current;
      const container = scrollContainerRef.current;
      if (!isMounted.current || !task || !container) {
        autoScrollRafRef.current = null;
        return;
      }

      const clientX = (task as any).currentClientX;
      if (clientX === undefined) {
        autoScrollRafRef.current = requestAnimationFrame(loop);
        return;
      }

      const startShiftDays = Math.round(
        (lastTimelineStartRef.current.getTime() - currentTimelineStartRef.current.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (startShiftDays > 0) {
        const addedPixels = startShiftDays * COLUMN_WIDTH;
        container.scrollLeft               += addedPixels;
        accumulatedShiftPixelsRef.current  += addedPixels;
        lastTimelineStartRef.current       = currentTimelineStartRef.current;
      }

      const containerRect    = container.getBoundingClientRect();
      const scrollThreshold  = 100;
      const baseScrollSpeed  = 25;
      const leftBound        = containerRect.left  + scrollThreshold;
      const rightBound       = containerRect.right - scrollThreshold;

      let scrollAmount = 0;
      if (clientX > rightBound) {
        scrollAmount =  Math.min(1.5, (clientX - rightBound) / scrollThreshold) * baseScrollSpeed;
      } else if (clientX < leftBound) {
        scrollAmount = -Math.min(1.5, (leftBound - clientX) / scrollThreshold) * baseScrollSpeed;
      }

      if (scrollAmount !== 0) {
        container.scrollLeft += scrollAmount;
        handleMouseMove({ clientX } as MouseEvent);
      }

      autoScrollRafRef.current = requestAnimationFrame(loop);
    };

    if (autoScrollRafRef.current === null) {
      autoScrollRafRef.current = requestAnimationFrame(loop);
    }
  }, [handleMouseMove, scrollContainerRef]);

  // ── handleMouseUp ─────────────────────────────────────────────────────────────
  const handleMouseUp = useCallback(async () => {
    const draggingTask = draggingTaskRef.current;
    if (!draggingTask) return;

    if (interactionRafRef.current !== null) {
      cancelAnimationFrame(interactionRafRef.current);
      interactionRafRef.current = null;
    }
    if (autoScrollRafRef.current !== null) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }

    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup",   handleMouseUp);

    const wasDragging = !!(draggingTask as any).__dragStarted;

    if (wasDragging) {
      window.dispatchEvent(new CustomEvent(GANTT_INTERACTION_EVENT, {
        detail: {
          activeId: draggingTask.taskId,
          offset:   0,
          type:     draggingTask.type,
          phase:    "dragEnd",
        }
      }));
    }

    if (!wasDragging) {
      draggingTaskRef.current            = null;
      daysOffsetRef.current              = 0;
      accumulatedShiftPixelsRef.current  = 0;
      initialTimelineStartRef.current    = null;
      return;
    }

    const offset     = daysOffsetRef.current;
    const msPerDay   = 86400000;
    const offsetMs   = offset * msPerDay;
    const newStart   = new Date(draggingTask.startTimeStamp + offsetMs);
    const newEnd     = new Date(draggingTask.endTimeStamp   + offsetMs);

    if (draggingTask.type === "resize-start") {
      newEnd.setTime(draggingTask.endTimeStamp);
      if (newStart >= newEnd) newStart.setTime(newEnd.getTime() - msPerDay);
    } else if (draggingTask.type === "resize-end") {
      newStart.setTime(draggingTask.startTimeStamp);
      if (newEnd <= newStart) newEnd.setTime(newStart.getTime() + msPerDay);
    }

    const currentDraggingTask = { 
      ...draggingTask,
      rootParentId: taskMapRef.current.get(draggingTask.taskId)?.rootParentId 
    };

    if (offset !== 0) {
      const getFreshPosition = (d: Date) => {
        const diff = d.getTime() - currentTimelineStartRef.current.getTime();
        return (diff / 86400000) * COLUMN_WIDTH;
      };

      const finalLeft  = getFreshPosition(newStart);
      const finalWidth = (Math.round((newEnd.getTime() - newStart.getTime()) / 86400000) + 1) * COLUMN_WIDTH;

      optimisticUpdatesRef.current.set(currentDraggingTask.taskId, { startTime: newStart, endTime: newEnd });
      dispatchRowStatus({
        id:               currentDraggingTask.taskId,
        isUpdating:       true,
        optimisticUpdate: { startTime: newStart, endTime: newEnd },
        left:             finalLeft,
        width:            finalWidth,
      });
    }

    draggingTaskRef.current            = null;
    daysOffsetRef.current              = 0;
    accumulatedShiftPixelsRef.current  = 0;
    initialTimelineStartRef.current    = null;

    try {
      if (offset !== 0) {
        processingIdsRef.current.add(currentDraggingTask.taskId);
    
        const res = await updateTaskDuration({
          id:     currentDraggingTask.rootParentId ?? "",
          taskId: currentDraggingTask.taskId,
          data: {
            startTime: formatToApiDate(newStart),
            endTime:   formatToApiDate(newEnd, true),
          },
        });

        if ((res as any)?.error) {
          throw new Error((res as any).error?.data?.message || "Failed to update");
        }

        toast.success(`Task updated`);
        onInteractionSuccess?.(currentDraggingTask.taskId);
      }
    } catch (error: any) {
      console.error("Interaction failed:", error);
      toast.error(error?.message || "Update failed");
    } finally {
      if (offset !== 0) {
        optimisticUpdatesRef.current.delete(currentDraggingTask.taskId);
        processingIdsRef.current.delete(currentDraggingTask.taskId);
        dispatchRowStatus({
          id:               currentDraggingTask.taskId,
          isUpdating:       false,
          optimisticUpdate: null,
        });
      }
    }
  }, [updateTaskDuration, onInteractionSuccess, handleMouseMove]);

  // ── handleMouseDown ───────────────────────────────────────────────────────────
  const handleMouseDown = useCallback((
    e: React.MouseEvent,
    taskId: string,
    type: "move" | "resize-start" | "resize-end"
  ) => {
    e.stopPropagation();
    e.preventDefault();

    if (draggingTaskRef.current || processingIdsRef.current.has(taskId)) return;

    const task = taskMapRef.current.get(taskId);
    if (!task || !scrollContainerRef.current) return;

    const start = normalizeDate(task.startTime) || new Date();
    const end   = normalizeDate(task.endTime)   || new Date(start.getTime() + 5 * 86400000);

    const initialDraggingState: DraggingTask = {
      taskId,
      rootParentId: task.rootParentId,
      startTimeStamp: start.getTime(),
      endTimeStamp:   end.getTime(),
      type,
      startX:              e.clientX,
      initialScrollLeft:   scrollContainerRef.current.scrollLeft,
    };

    initialTimelineStartRef.current    = new Date(currentTimelineStartRef.current);
    // FIX 2: Read from ref (always up-to-date via useEffect) instead of
    // timelineRange.start closure — keeps handleMouseDown reference stable.
    lastTimelineStartRef.current       = currentTimelineStartRef.current;
    // currentTimelineStartRef is already correct (synced by the useEffect below)

    draggingTaskRef.current            = initialDraggingState;
    daysOffsetRef.current              = 0;
    accumulatedShiftPixelsRef.current  = 0;
    (draggingTaskRef.current as any).currentClientX  = e.clientX;
    (draggingTaskRef.current as any).__dragStarted   = false;

    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup",   handleMouseUp);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseup",   handleMouseUp);

    startAutoScrollLoop();
  }, [scrollContainerRef, startAutoScrollLoop, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup",   handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return {
    handleMouseDown,
  };
};
