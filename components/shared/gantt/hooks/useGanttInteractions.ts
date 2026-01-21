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
  updateTaskDuration: (args: { id: string | number; taskId: string | number; data: any }) => { unwrap: () => Promise<any> },
  updateLabelEvent: (args: { id: string | number; labelId: string | number; eventId: string | number; data: any }) => { unwrap: () => Promise<any> },
  expandTimelineIfNeeded: (date: Date) => void,
  scrollContainerRef: React.RefObject<HTMLDivElement | null>
) => {
  const [draggingTask, setDraggingTask] = useState<DraggingTask | null>(null);
  const [daysOffset, setDaysOffset] = useState(0);
  const [optimisticUpdates, setOptimisticUpdates] = useState<Map<string, OptimisticUpdate>>(new Map());

  // Refs for stable access in event listeners
  const draggingTaskRef = useRef<DraggingTask | null>(null);
  const daysOffsetRef = useRef(0);
  const previousScrollWidth = useRef<number>(0);

  const handleMouseDown = useCallback((e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel = false) => {
    e.stopPropagation();
    const task = isLabel 
      ? projectData?.labels.flatMap((l) => l.events.map((ev) => ({ ...ev, labelId: l.labelId, color: l.color, isLabel: true }))).find((ev) => `${ev.labelId}-${ev.eventId}` === taskId)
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
           await updateTaskDuration({
            id: projectData?.project?.id,
            taskId: currentDraggingTask.taskId,
            data: {
              startTime: newStart.toISOString(),
              endTime: newEnd.toISOString(),
            },
          }).unwrap();
          
          setOptimisticUpdates(prev => {
            const newMap = new Map(prev);
            newMap.delete(currentDraggingTask.taskId);
            return newMap;
          });
          
          toast.success("Task updated");
        } else {
          // Label event update
          const [labelId, eventId] = currentDraggingTask.taskId.split("-");
          await updateLabelEvent({
            id: projectData?.project?.id,
            labelId,
            eventId,
            data: {
              activeFrom: newStart.toISOString(),
              activeTo: newEnd.toISOString(),
            },
          }).unwrap();

          setOptimisticUpdates(prev => {
            const newMap = new Map(prev);
            newMap.delete(currentDraggingTask.taskId);
            return newMap;
          });

          toast.success("Label event updated");
        }
      } catch (error) {
        console.error("Failed to update duration:", error);
        setOptimisticUpdates(prev => {
          const newMap = new Map(prev);
          newMap.delete(currentDraggingTask.taskId);
          return newMap;
        });
        toast.error(`Failed to update ${currentDraggingTask.isLabel ? "label event" : "task"}`);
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

