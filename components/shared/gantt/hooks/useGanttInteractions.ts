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
  scrollContainerRef: React.RefObject<HTMLDivElement | null>,
  timelineRange: TimelineRange,
  taskMap: Map<string, any>,
  onInteractionSuccess?: (taskId: string) => void
) => {
  const [draggingTask, setDraggingTask] = useState<DraggingTask | null>(null);
  const [optimisticUpdates, setOptimisticUpdates] = useState<Map<string, OptimisticUpdate>>(new Map());
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  
  // ── Refs ─────────────────────────────────────────────────────────────────────
  const ganttDataRef = useRef(ganttData);
  const lastTimelineStartRef = useRef<Date>(timelineRange.start);
  const currentTimelineStartRef = useRef<Date>(timelineRange.start);
  const isMounted = useRef(true);
  const draggingTaskRef = useRef<DraggingTask | null>(null);
  const daysOffsetRef = useRef(0);
  const accumulatedShiftPixelsRef = useRef(0);
  const initialTimelineStartRef = useRef<Date | null>(null);
  const expandTimelineRef = useRef(expandTimelineIfNeeded);
  const taskMapRef = useRef(taskMap);

  // Animation Frame Refs
  const autoScrollRafRef = useRef<number | null>(null);
  const interactionRafRef = useRef<number | null>(null);

  // Keep latest values in refs to avoid stale closures in event listeners
  useEffect(() => { ganttDataRef.current = ganttData; }, [ganttData]);
  useEffect(() => { expandTimelineRef.current = expandTimelineIfNeeded; }, [expandTimelineIfNeeded]);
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
    lastTimelineStartRef.current = currentTimelineStartRef.current;
    currentTimelineStartRef.current = timelineRange.start;
  }, [timelineRange.start]);

  // ── handleMouseMove ───────────────────────────────────────────────────────────
  // IMPORTANT: reads everything from refs — no state in the closure.
  // This makes it safe to attach once and never re-attach.
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const draggingTaskInfo = draggingTaskRef.current;
    if (!draggingTaskInfo || !scrollContainerRef.current) return;

    (draggingTaskInfo as any).currentClientX = e.clientX;

    // Threshold check: only set state (re-render) after 5px of movement.
    // Until then, we don't render anything — pure ref world.
    const hasCrossedThreshold = !!(draggingTaskInfo as any).__dragStarted;
    if (!hasCrossedThreshold) {
      const dist = Math.abs(e.clientX - draggingTaskInfo.startX);
      if (dist > 5) {
        (draggingTaskInfo as any).__dragStarted = true;
        setDraggingTask({ ...draggingTaskInfo });
      }
      return;
    }

    // Stable coordinate calculation from initial timestamps
    const currentScrollLeft = scrollContainerRef.current.scrollLeft;
    const scrollDelta = currentScrollLeft - draggingTaskInfo.initialScrollLeft;
    const mouseDeltaX = e.clientX - draggingTaskInfo.startX;
    const totalPixelDelta = mouseDeltaX + scrollDelta - accumulatedShiftPixelsRef.current;
    const offset = Math.round(totalPixelDelta / COLUMN_WIDTH);

    if (offset !== daysOffsetRef.current) {
      daysOffsetRef.current = offset;

      if (interactionRafRef.current !== null) cancelAnimationFrame(interactionRafRef.current);

      interactionRafRef.current = requestAnimationFrame(() => {
        if (!isMounted.current) return;

        window.dispatchEvent(new CustomEvent(GANTT_INTERACTION_EVENT, {
          detail: {
            activeId: draggingTaskInfo.taskId,
            offset,
            type: draggingTaskInfo.type,
            isLabel: draggingTaskInfo.isLabel,
          }
        }));

        const msPerDay = 86400000;
        const offsetMs = offset * msPerDay;
        let newStartMs = draggingTaskInfo.startTimeStamp;
        let newEndMs = draggingTaskInfo.endTimeStamp;

        if (draggingTaskInfo.type === "move") {
          newStartMs += offsetMs;
          newEndMs += offsetMs;
        } else if (draggingTaskInfo.type === "resize-start") {
          newStartMs += offsetMs;
          if (newStartMs >= newEndMs) newStartMs = newEndMs - msPerDay;
        } else if (draggingTaskInfo.type === "resize-end") {
          newEndMs += offsetMs;
          if (newEndMs <= newStartMs) newEndMs = newStartMs + msPerDay;
        }

        expandTimelineRef.current(new Date(newStartMs));
        expandTimelineRef.current(new Date(newEndMs));

        interactionRafRef.current = null;
      });
    }
  }, [scrollContainerRef]);
  // NOTE: no `draggingTask` state in deps — we read from draggingTaskRef instead.
  // This is intentional: the handler never becomes stale and never needs re-attaching.

  // ── Auto-scroll loop ──────────────────────────────────────────────────────────
  const startAutoScrollLoop = useCallback(() => {
    const loop = () => {
      const task = draggingTaskRef.current;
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
        container.scrollLeft += addedPixels;
        accumulatedShiftPixelsRef.current += addedPixels;
        lastTimelineStartRef.current = currentTimelineStartRef.current;
      }

      // Proximity auto-scroll
      const containerRect = container.getBoundingClientRect();
      const scrollThreshold = 100;
      const baseScrollSpeed = 25;
      const leftBound = containerRect.left + scrollThreshold;
      const rightBound = containerRect.right - scrollThreshold;

      let scrollAmount = 0;
      if (clientX > rightBound) {
        scrollAmount = Math.min(1.5, (clientX - rightBound) / scrollThreshold) * baseScrollSpeed;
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
    window.removeEventListener("mouseup", handleMouseUp);

    const wasDragging = !!(draggingTask as any).__dragStarted;

    // KEY: Simple click — only clean up refs, never touch React state.
    // Any setState call here (even setDraggingTask(null) when already null)
    // would trigger a re-render of the entire Gantt tree.
    if (!wasDragging) {
      draggingTaskRef.current = null;
      daysOffsetRef.current = 0;
      accumulatedShiftPixelsRef.current = 0;
      initialTimelineStartRef.current = null;
      return;
    }

    const offset = daysOffsetRef.current;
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
        newMap.set(currentDraggingTask.taskId, { startTime: newStart, endTime: newEnd });
        return newMap;
      });
    }

    // Reset drag state (only reached after an actual drag)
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
      draggingTaskRef.current = null;
      daysOffsetRef.current = 0;
      accumulatedShiftPixelsRef.current = 0;
      initialTimelineStartRef.current = null;
      // Only mutate processingIds if we actually added to it (only when offset !== 0)
      if (offset !== 0) {
        setProcessingIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(currentDraggingTask.taskId);
          return newSet;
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

    if (draggingTaskRef.current || processingIds.has(taskId)) return;

    const task = taskMapRef.current.get(taskId);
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
    (draggingTaskRef.current as any).currentClientX = e.clientX;
    (draggingTaskRef.current as any).__dragStarted = false;

    // KEY FIX: Attach listeners immediately on mousedown.
    // If we wait for draggingTask state to be non-null (via useEffect),
    // the mousemove listener is never attached before the 5px threshold fires,
    // so drag is completely broken.
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseup", handleMouseUp);

    startAutoScrollLoop();
  }, [scrollContainerRef, startAutoScrollLoop, processingIds, handleMouseMove, handleMouseUp]);
// NOTE: taskMap intentionally omitted from deps — accessed via taskMapRef to keep this
// function reference stable across visibleRows changes (prevents all-row re-renders).


  // ── Cleanup on unmount ────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return {
    draggingTask,
    handleMouseDown,
    optimisticUpdates,
    processingIds,
  };
};
