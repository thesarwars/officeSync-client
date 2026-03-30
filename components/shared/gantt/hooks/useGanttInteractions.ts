/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { DraggingTask, GanttData, TimelineRange } from "../types";
import { COLUMN_WIDTH, normalizeToUtcTimestamp } from "./useGanttTimeline";

interface OptimisticUpdate {
  startTime: number;
  endTime: number;
}

const formatToApiDate = (ts: number, isEnd = false) => {
  const date = new Date(ts);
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
  optimisticUpdate?: { startTime: number; endTime: number } | null;
  /** The interaction type that triggered this update — used to determine visual state transitions */
  interactionType?: "move" | "resize-start" | "resize-end";
  /** True if the API call succeeded — row should NOT revert visual state */
  didSucceed?: boolean;
}

const dispatchRowStatus = (detail: GanttRowStatusDetail) => {
  window.dispatchEvent(new CustomEvent<GanttRowStatusDetail>(GANTT_ROW_STATUS_EVENT, { detail }));
};

export const useGanttInteractions = (
  ganttData: GanttData | null,
  updateTaskDuration: (args: { id: string | number; taskId: string | number; data: { startTime?: string; endTime?: string } }) => Promise<any>,
  expandTimelineIfNeeded: (dates: (number)[]) => void,
  scrollContainerRef: React.RefObject<HTMLDivElement | null>,
  timelineRange: TimelineRange,
  taskMap: Map<string, any>,
  onInteractionSuccess?: (taskId: string) => void
) => {
  const optimisticUpdatesRef = useRef<Map<string, OptimisticUpdate>>(new Map());
  const processingIdsRef     = useRef<Set<string>>(new Set());

  // ── Refs ─────────────────────────────────────────────────────────────────────
  const ganttDataRef              = useRef(ganttData);
  const anchorTimestampRef        = useRef<number>(timelineRange.start.getTime());
  const isMounted                 = useRef(true);
  const draggingTaskRef           = useRef<DraggingTask | null>(null);
  const taskMapRef                = useRef(taskMap);
  const daysOffsetRef             = useRef(0);
  const accumulatedShiftPixelsRef = useRef(0);
  const expandTimelineRef         = useRef(expandTimelineIfNeeded);

  // Animation Frame Refs
  const autoScrollRafRef   = useRef<number | null>(null);
  const interactionRafRef  = useRef<number | null>(null);

  // Keep latest values in refs to avoid stale closures in event listeners
  useEffect(() => { ganttDataRef.current = ganttData; }, [ganttData]);
  useEffect(() => { expandTimelineRef.current = expandTimelineIfNeeded; }, [expandTimelineIfNeeded]);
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
    anchorTimestampRef.current = timelineRange.start.getTime();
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

        // ── Real-time Optimistic Update (Bypass React) ────────────────────────
        dispatchRowStatus({
          id:               draggingTaskInfo.taskId,
          isUpdating:       true,
          interactionType:  draggingTaskInfo.type,
          optimisticUpdate: { startTime: newStartMs, endTime: newEndMs },
        });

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
      return;
    }

    const offset     = daysOffsetRef.current;
    const msPerDay   = 86400000;
    const offsetMs   = offset * msPerDay;
    
    let newStartTs = draggingTask.startTimeStamp + offsetMs;
    let newEndTs   = draggingTask.endTimeStamp   + offsetMs;

    if (draggingTask.type === "resize-start") {
      newEndTs = draggingTask.endTimeStamp;
      if (newStartTs >= newEndTs) newStartTs = newEndTs - msPerDay;
    } else if (draggingTask.type === "resize-end") {
      newStartTs = draggingTask.startTimeStamp;
      if (newEndTs <= newStartTs) newEndTs = newStartTs + msPerDay;
    }

    const taskEntry = taskMapRef.current.get(draggingTask.taskId);
    const currentDraggingTask = { 
      ...draggingTask,
      rootParentId: taskEntry?.rootParentId,
      // parentId = direct parent for API routing; falls back to rootParentId
      parentId: taskEntry?.parentId || taskEntry?.rootParentId,
    };

    if (offset !== 0) {
      optimisticUpdatesRef.current.set(currentDraggingTask.taskId, { startTime: newStartTs, endTime: newEndTs });

      // 1. Dim the bar to show a server commit is in progress (no position update)
      dispatchRowStatus({
        id:         currentDraggingTask.taskId,
        isUpdating: true,
      });

      // 2. Lock in the final optimistic position separately
      dispatchRowStatus({
        id:               currentDraggingTask.taskId,
        isUpdating:       true,
        optimisticUpdate: { startTime: newStartTs, endTime: newEndTs },
      });
    }

    draggingTaskRef.current            = null;
    daysOffsetRef.current              = 0;
    accumulatedShiftPixelsRef.current  = 0;

    let succeeded = false;
    try {
      if (offset !== 0) {
        processingIdsRef.current.add(currentDraggingTask.taskId);
    
        const res = await updateTaskDuration({
          // Use direct parentId for the API route — avoids "task does not belong" error
          // e.g. /tasks/{parentId}/gantt/tasks/{taskId}
          id:     currentDraggingTask.parentId ?? currentDraggingTask.rootParentId ?? "",
          taskId: currentDraggingTask.taskId,
          data: {
            startTime: formatToApiDate(newStartTs),
            endTime:   formatToApiDate(newEndTs, true),
          },
        });

        if ((res as any)?.error) {
          throw new Error((res as any).error?.data?.message || "Failed to update");
        }

        succeeded = true;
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
          didSucceed:       succeeded,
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

    const start = normalizeToUtcTimestamp(task.startTime) || anchorTimestampRef.current;
    const end   = normalizeToUtcTimestamp(task.endTime)   || (start + 5 * 86400000);

    const initialDraggingState: DraggingTask = {
      taskId,
      rootParentId: task.rootParentId,
      startTimeStamp: start,
      endTimeStamp:   end,
      type,
      startX:              e.clientX,
      initialScrollLeft:   scrollContainerRef.current.scrollLeft,
    };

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
