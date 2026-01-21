/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { DraggingTask, GanttProjectData } from "../types";
import { COLUMN_WIDTH } from "./useGanttTimeline";

interface OptimisticUpdate {
  startTime: Date;
  endTime: Date;
}

export const useGanttInteractions = (
  projectData: GanttProjectData | null,
  updateTaskDuration: (args: { id: string | number; taskId: string | number; data: any }) => Promise<any>,
  updateLabelEvent: (args: { id: string | number; labelId: string | number; eventId: string | number; data: any }) => Promise<any>,
  expandTimelineIfNeeded: (date: Date) => void,
  scrollContainerRef: React.RefObject<HTMLDivElement | null>
) => {
  const [draggingTask, setDraggingTask] = useState<DraggingTask | null>(null);
  const [daysOffset, setDaysOffset] = useState(0);
  const [optimisticUpdates, setOptimisticUpdates] = useState<Map<string, OptimisticUpdate>>(new Map());
  const lastSeenData = useRef<GanttProjectData | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const isMatch = useCallback((serverStart: string | Date, serverEnd: string | Date, optimistic: OptimisticUpdate) => {
    const sStart = new Date(serverStart).getTime();
    const sEnd = new Date(serverEnd).getTime();
    const oStart = optimistic.startTime.getTime();
    const oEnd = optimistic.endTime.getTime();
    // Allow for slight differences in ISO strings if necessary, but getTime() is usually precise enough
    return Math.abs(sStart - oStart) < 1000 && Math.abs(sEnd - oEnd) < 1000;
  }, []);

  useEffect(() => {
    if (!projectData || optimisticUpdates.size === 0) {
      lastSeenData.current = projectData;
      return;
    }

    setOptimisticUpdates(prev => {
      const newMap = new Map(prev);
      let changed = false;

      // Pre-calculate maps for O(1) lookup
      const taskMap = new Map(projectData.tasks.map(t => [t.taskId, t]));
      const lastTaskMap = new Map(lastSeenData.current?.tasks.map(t => [t.taskId, t]) || []);
      
      const labelMap = new Map(projectData.labels.map(l => [l.labelId, l]));
      const lastLabelMap = new Map(lastSeenData.current?.labels.map(l => [l.labelId, l]) || []);

      for (const [taskId, optimistic] of newMap.entries()) {
        const isLabel = taskId.includes("___");
        
        let currentServerStart: string | Date | undefined;
        let currentServerEnd: string | Date | undefined;
        let lastServerStart: string | Date | undefined;
        let lastServerEnd: string | Date | undefined;

        if (!isLabel) {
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
          const [labelId, eventId] = taskId.split("___");
          const label = labelMap.get(labelId);
          const event = label?.events.find(e => e.eventId === eventId);
          const lastLabel = lastLabelMap.get(labelId);
          const lastEvent = lastLabel?.events.find(e => e.eventId === eventId);
          
          if (event) {
            currentServerStart = event.activeFrom;
            currentServerEnd = event.activeTo;
          }
          if (lastEvent) {
            lastServerStart = lastEvent.activeFrom;
            lastServerEnd = lastEvent.activeTo;
          }
        }

        if (currentServerStart && currentServerEnd) {
          // 1. Match Case: Server now has our optimistic data
          if (isMatch(currentServerStart, currentServerEnd, optimistic)) {
            newMap.delete(taskId);
            changed = true;
            continue;
          }

          // 2. Conflict Case: Server data changed since we last saw it, but doesn't match our optimistic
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

    lastSeenData.current = projectData;
  }, [projectData, optimisticUpdates, isMatch]);

  // Refs for stable access in event listeners
  const draggingTaskRef = useRef<DraggingTask | null>(null);
  const daysOffsetRef = useRef(0);
  const previousScrollWidth = useRef<number>(0);

  const handleMouseDown = useCallback((e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel = false) => {
    e.stopPropagation();
    const task = isLabel 
      ? projectData?.labels.flatMap((l) => l.events.map((ev) => ({ ...ev, labelId: l.labelId, color: l.color, isLabel: true }))).find((ev) => `${ev.labelId}___${ev.eventId}` === taskId)
      : projectData?.tasks.find((t) => t.taskId === taskId);

    if (!task || !scrollContainerRef.current) return;

    const initialDraggingState: DraggingTask = {
      taskId,
      isLabel,
      initialStartTime: new Date(isLabel ? (task as any).activeFrom : (task as any).startTime),
      initialEndTime: new Date(isLabel ? (task as any).activeTo : (task as any).endTime),
      type,
      startX: e.clientX,
      initialScrollLeft: scrollContainerRef.current.scrollLeft,
    };

    draggingTaskRef.current = initialDraggingState;
    daysOffsetRef.current = 0;
    setDraggingTask(initialDraggingState);
    setDaysOffset(0);
  }, [projectData, scrollContainerRef]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const draggingTask = draggingTaskRef.current;
    if (!draggingTask || !scrollContainerRef.current) return;

    // Adjust deltaX to account for scroll changes
    const scrollDelta = scrollContainerRef.current.scrollLeft - draggingTask.initialScrollLeft;
    const deltaX = (e.clientX - draggingTask.startX) + scrollDelta;
    const offset = Math.round(deltaX / COLUMN_WIDTH);

    if (offset !== daysOffsetRef.current) {
      daysOffsetRef.current = offset;
      setDraggingTask(prev => prev ? { ...prev } : null); // Trigger re-render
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

      // Store current scroll width before potential expansion
      previousScrollWidth.current = scrollContainerRef.current.scrollWidth;

      expandTimelineIfNeeded(newStart);
      expandTimelineIfNeeded(newEnd);
      
      // Auto-scroll during resize to keep task visible
      requestAnimationFrame(() => {
        if (!scrollContainerRef.current) return;
        
        const container = scrollContainerRef.current;
        const scrollWidthDiff = container.scrollWidth - previousScrollWidth.current;
        
        if (scrollWidthDiff > 0) {
          container.scrollLeft += scrollWidthDiff;
        }
        
        const taskRightEdge = (draggingTask.type === "resize-end" || draggingTask.type === "move") 
          ? e.clientX - container.getBoundingClientRect().left + container.scrollLeft
          : 0;
        
        if (taskRightEdge > 0) {
          const viewportRight = container.scrollLeft + container.clientWidth;
          const scrollThreshold = 100;
          
          if (taskRightEdge > viewportRight - scrollThreshold) {
            const scrollAmount = taskRightEdge - (viewportRight - scrollThreshold);
            container.scrollLeft += scrollAmount;
          }
        }
        
        previousScrollWidth.current = container.scrollWidth;
      });
    }
  }, [expandTimelineIfNeeded, scrollContainerRef]);

  const handleMouseUp = useCallback(async () => {
    const draggingTask = draggingTaskRef.current;
    if (!draggingTask) return;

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
    
    // Apply optimistic update BEFORE clearing drag state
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

    // Clear drag state
    draggingTaskRef.current = null;
    daysOffsetRef.current = 0;
    setDraggingTask(null);
    setDaysOffset(0);
    previousScrollWidth.current = 0;

    if (offset !== 0 && projectData) {
      try {
        if (!currentDraggingTask.isLabel) {
          const res = await updateTaskDuration({
            id: projectData?.project?.id,
            taskId: currentDraggingTask.taskId,
            data: {
              startTime: newStart.toISOString(),
              endTime: newEnd.toISOString(),
            },
          });

          if ((res as any)?.error) {
            throw new Error((res as any).error?.data?.message || "Failed to update task");
          }
          
          toast.success("Task updated");
        } else {
          // Label event update
          const [labelId, eventId] = currentDraggingTask.taskId.split("___");
          
          const res = await updateLabelEvent({
            id: projectData?.project?.id,
            labelId,
            eventId,
            data: {
              activeFrom: newStart.toISOString(),
              activeTo: newEnd.toISOString(),
            },
          });

          if ((res as any)?.error) {
            throw new Error((res as any).error?.data?.message || "Failed to update label event");
          }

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
      }
    }
  }, [projectData, updateTaskDuration, updateLabelEvent]);

  useEffect(() => {
    if (draggingTask) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    } else {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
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
  };
};
