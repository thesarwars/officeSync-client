/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { DraggingTask, GanttProjectData } from "../types";
import { COLUMN_WIDTH } from "./useGanttTimeline";

export const useGanttInteractions = (
  projectData: GanttProjectData | null,
  updateTaskDuration: (args: { id: string | number; taskId: string | number; data: any }) => { unwrap: () => Promise<any> },
  expandTimelineIfNeeded: (date: Date) => void
) => {
  const [draggingTask, setDraggingTask] = useState<DraggingTask | null>(null);
  const [daysOffset, setDaysOffset] = useState(0);

  const handleMouseDown = useCallback((e: React.MouseEvent, taskId: string, type: "move" | "resize-start" | "resize-end", isLabel = false) => {
    e.stopPropagation();
    const task = isLabel 
      ? projectData?.labels.flatMap((l) => l.events.map((ev) => ({ ...ev, labelId: l.labelId, color: l.color, isLabel: true }))).find((ev) => `${ev.labelId}-${ev.eventId}` === taskId)
      : projectData?.tasks.find((t) => t.taskId === taskId);

    if (!task) return;

    setDraggingTask({
      taskId,
      isLabel,
      initialStartTime: new Date(isLabel ? (task as any).activeFrom : (task as any).startTime),
      initialEndTime: new Date(isLabel ? (task as any).activeTo : (task as any).endTime),
      type,
      startX: e.clientX,
    });
    setDaysOffset(0);
  }, [projectData]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!draggingTask) return;

    const deltaX = e.clientX - draggingTask.startX;
    const offset = Math.round(deltaX / COLUMN_WIDTH);

    if (offset !== daysOffset) {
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
    }
  }, [draggingTask, daysOffset, expandTimelineIfNeeded]);

  const handleMouseUp = useCallback(async (e: MouseEvent) => {
    if (!draggingTask) return;

    const deltaX = e.clientX - draggingTask.startX;
    const finalOffset = Math.round(deltaX / COLUMN_WIDTH);

    const newStart = new Date(draggingTask.initialStartTime);
    const newEnd = new Date(draggingTask.initialEndTime);

    if (draggingTask.type === "move") {
      newStart.setDate(newStart.getDate() + finalOffset);
      newEnd.setDate(newEnd.getDate() + finalOffset);
    } else if (draggingTask.type === "resize-start") {
      newStart.setDate(newStart.getDate() + finalOffset);
      if (newStart >= newEnd) newStart.setDate(newEnd.getDate() - 1);
    } else if (draggingTask.type === "resize-end") {
      newEnd.setDate(newEnd.getDate() + finalOffset);
      if (newEnd <= newStart) newEnd.setDate(newStart.getDate() + 1);
    }

    const currentDraggingTask = draggingTask;
    setDraggingTask(null);
    setDaysOffset(0);

    if (finalOffset !== 0 && projectData) {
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
          toast.success("Task updated");
        }
      } catch (error) {
        console.error("Failed to update task duration:", error);
        toast.error("Failed to update task");
      }
    }
  }, [draggingTask, projectData, updateTaskDuration]);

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
  };
};
