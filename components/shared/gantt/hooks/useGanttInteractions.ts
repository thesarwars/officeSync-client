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
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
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
  updateLabelEvent: (args: { id: string | number; labelId: string | number; eventId: string | number; data: { activeFrom?: string; activeTo?: string } }) => Promise<any>,
  expandTimelineIfNeeded: (dates: (Date | number | string)[]) => void,
  scrollContainerRef: React.RefObject<HTMLDivElement | null>,
  timelineRange: TimelineRange,
  taskMap: Map<string, any>, // Keep any for values for now due to complexity, but fixed signature
  onInteractionSuccess?: (taskId: string) => void
) => {
  // console.log("useGanttInteractions Called")
  // ── All "state" is now in refs — zero React state, zero re-renders ────────────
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
  // taskMap changes every time visibleRows changes — keep it in a ref so
  // handleMouseDown doesn't need it in its dep array and stays stable.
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
  // IMPORTANT: reads everything from refs — no state in the closure.
  // This makes it safe to attach once and never re-attach.
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const draggingTaskInfo = draggingTaskRef.current;
    if (!draggingTaskInfo || !scrollContainerRef.current) return;

    (draggingTaskInfo as any).currentClientX = e.clientX;

    // Threshold check: only cross once per drag.
    // We dispatch a DOM event for visual feedback — NO setState → zero re-renders.
    const hasCrossedThreshold = !!(draggingTaskInfo as any).__dragStarted;
    if (!hasCrossedThreshold) {
      const dist = Math.abs(e.clientX - draggingTaskInfo.startX);
      if (dist > 5) {
        (draggingTaskInfo as any).__dragStarted = true;
        // Signal drag start via DOM event — rows apply visual styling themselves
        window.dispatchEvent(new CustomEvent(GANTT_INTERACTION_EVENT, {
          detail: {
            activeId: draggingTaskInfo.taskId,
            offset:   0,
            type:     draggingTaskInfo.type,
            isLabel:  draggingTaskInfo.isLabel,
            phase:    "dragStart",
          }
        }));
      }
      return;
    }

    // Stable coordinate calculation from initial timestamps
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
            isLabel:  draggingTaskInfo.isLabel,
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

        // Only trigger React state update if we are actually at the boundary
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
  // NOTE: no `draggingTask` state in deps — we read from draggingTaskRef instead.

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

      // Compensate for timeline left-expansion
      const startShiftDays = Math.round(
        (lastTimelineStartRef.current.getTime() - currentTimelineStartRef.current.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (startShiftDays > 0) {
        const addedPixels = startShiftDays * COLUMN_WIDTH;
        container.scrollLeft               += addedPixels;
        accumulatedShiftPixelsRef.current  += addedPixels;
        lastTimelineStartRef.current       = currentTimelineStartRef.current;
      }

      // Proximity auto-scroll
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

    // Stop animation frames
    if (interactionRafRef.current !== null) {
      cancelAnimationFrame(interactionRafRef.current);
      interactionRafRef.current = null;
    }
    if (autoScrollRafRef.current !== null) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }

    // Remove global listeners as early as possible
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup",   handleMouseUp);

    const wasDragging = !!(draggingTask as any).__dragStarted;

    // Signal drag end via DOM event so bars remove their drag styling
    if (wasDragging) {
      window.dispatchEvent(new CustomEvent(GANTT_INTERACTION_EVENT, {
        detail: {
          activeId: draggingTask.taskId,
          offset:   0,
          type:     draggingTask.type,
          isLabel:  draggingTask.isLabel,
          phase:    "dragEnd",
        }
      }));
    }

    // Simple click — only clean up refs, never touch React state.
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

    const currentDraggingTask = { ...draggingTask };

    // ── Notify the SINGLE affected row via DOM event — no React setState ──────
    if (offset !== 0) {
      const getFreshPosition = (d: Date) => {
        const diff = d.getTime() - currentTimelineStartRef.current.getTime();
        return (diff / 86400000) * COLUMN_WIDTH;
      };

      const finalLeft  = getFreshPosition(newStart);
      const finalWidth = (Math.round((newEnd.getTime() - newStart.getTime()) / 86400000) + 1) * COLUMN_WIDTH;

      // console.log(`[MouseUp] ID: ${currentDraggingTask.taskId}`, {
      //   offset,
      //   newStart: newStart.toISOString(),
      //   newEnd:   newEnd.toISOString(),
      //   finalLeft,
      //   finalWidth,
      //   timelineStart: currentTimelineStartRef.current.toISOString()
      // });

      optimisticUpdatesRef.current.set(currentDraggingTask.taskId, { startTime: newStart, endTime: newEnd });
      dispatchRowStatus({
        id:               currentDraggingTask.taskId,
        isUpdating:       true,
        optimisticUpdate: { startTime: newStart, endTime: newEnd },
        left:             finalLeft,
        width:            finalWidth,
      });
    }

    // Reset drag refs
    draggingTaskRef.current            = null;
    daysOffsetRef.current              = 0;
    accumulatedShiftPixelsRef.current  = 0;
    initialTimelineStartRef.current    = null;

    try {
      if (offset !== 0 && ganttDataRef.current) {
        processingIdsRef.current.add(currentDraggingTask.taskId);
    

        const res = !currentDraggingTask.isLabel
          ? await updateTaskDuration({
              id:     ganttDataRef.current?.project?.id ?? "",
              taskId: currentDraggingTask.taskId,
              data: {
                startTime: formatToApiDate(newStart),
                endTime:   formatToApiDate(newEnd, true),
              },
            })
          : await updateLabelEvent({
              id:      ganttDataRef.current?.project?.id,
              labelId: currentDraggingTask.taskId.split("___")[0],
              eventId: currentDraggingTask.taskId.split("___")[1],
              data: {
                activeFrom: formatToApiDate(newStart),
                activeTo:   formatToApiDate(newEnd, true),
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
      toast.error(error?.message || "Update failed");
    } finally {
      // Always clean up — notify the row to stop loading and clear optimistic position.
      // On success: server data (RTK Query refetch) will update the row's props and it
      //             will re-render naturally with updated dates.
      // On error:   clearing optimisticUpdate restores the original bar position.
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
  }, [updateTaskDuration, updateLabelEvent, onInteractionSuccess, handleMouseMove]);

  // ── handleMouseDown ───────────────────────────────────────────────────────────
  const handleMouseDown = useCallback((
    e: React.MouseEvent,
    taskId: string,
    type: "move" | "resize-start" | "resize-end",
    isLabel = false
  ) => {
    e.stopPropagation();
    e.preventDefault(); // Prevents browser focus-jumping in large scrollable areas

    // Read processingIds from ref — no state dependency, keeps this function stable
    if (draggingTaskRef.current || processingIdsRef.current.has(taskId)) return;

    const task = taskMapRef.current.get(taskId);
    if (!task || !scrollContainerRef.current) return;

    const start = normalizeDate(isLabel ? task.event.activeFrom : task.startTime);
    const end   = normalizeDate(isLabel ? task.event.activeTo   : task.endTime);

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
      endTimeStamp:   end.getTime(),
      type,
      startX:              e.clientX,
      initialScrollLeft:   scrollContainerRef.current.scrollLeft,
    };

    initialTimelineStartRef.current    = new Date(currentTimelineStartRef.current);
    
    // Synchronize these immediately to prevent at most one frame of "old" diff scroll in the loop
    lastTimelineStartRef.current       = timelineRange.start;
    currentTimelineStartRef.current    = timelineRange.start;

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
  }, [scrollContainerRef, startAutoScrollLoop, handleMouseMove, handleMouseUp, timelineRange.start]);
  // NOTE: processingIds intentionally read from ref — keeps handleMouseDown stable.
  // NOTE: taskMap intentionally read via taskMapRef — keeps this stable across visibleRows changes.

  // ── Cleanup on unmount ────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup",   handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return {
    handleMouseDown,
    // optimisticUpdates and processingIds intentionally NOT returned.
    // Rows now self-manage via GANTT_ROW_STATUS_EVENT DOM events.
  };
};
