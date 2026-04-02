"use client";
import React, { useCallback, memo } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
} from "@dnd-kit/core";
import TaskColumn from "./TaskColumn";
import TaskCard from "./TaskCard";

import { Task, TaskStatus } from "@/types/tasks/Tasks";
import { useUpdateTaskMutation } from "@/lib/api/tasksApi";
import { toast } from "sonner";
import { useTaskActions, useActiveDragTask, taskStore } from "../TaskDataContext";

// ─── DragOverlay ──────────────────────────────────────────────────────────────
// Isolated subscriber: only this component re-renders when activeTask changes.
// TaskBoard itself is completely shielded from drag-start / drag-end state changes.
const TaskDragOverlay = memo(() => {
  const activeTask = useActiveDragTask();
  return (
    <DragOverlay>
      {activeTask && activeTask?.status ? (
        <TaskCard task={activeTask} status={activeTask?.status} isDragging />
      ) : null}
    </DragOverlay>
  );
});

TaskDragOverlay.displayName = "TaskDragOverlay";

// ─── Board ────────────────────────────────────────────────────────────────────
interface TaskBoardProps {
  statuses: TaskStatus[];
  projectId?: string;
  parentTaskId?: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
  isLoading?: boolean;
}

const TaskBoard = memo(({ 
  statuses, 
  projectId, 
  parentTaskId,
  sortBy, 
  sortOrder, 
  priorityFilter,
  isLoading,
}: TaskBoardProps) => {
  // console.log("🎨 [Render] TaskBoard");

  // Do NOT add useState(activeTask) here — that would re-render TaskBoard + all
  // TaskColumn shells on every drag start/end. Instead, use the external store.
  const { moveTask, setMovingState, setActiveDragTask } = useTaskActions();
  const [updateTask] = useUpdateTaskMutation();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    // Write to external store — no component state update means no re-render of TaskBoard
    setActiveDragTask((event.active.data.current as { task: Task })?.task || null);
  }, [setActiveDragTask]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;

    // Read active task synchronously from store — no stale closure issue
    const activeTask = taskStore.getState().activeTask;

    // Clear the overlay immediately before the async work
    setActiveDragTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    const newStatus = statuses?.find((s: TaskStatus) => s.id === overId || s.name === overId);
    
    if (newStatus && activeTask && activeTask.status?.id !== newStatus.id) {
      const fromStatusId = activeTask.status?.id || "";
      const fromStatusName = activeTask.status?.name || "";
      const fromStatusColor = activeTask.status?.color || "";
      const toStatusId = newStatus.id;

      // Optimistic Update
      moveTask(taskId, fromStatusId, toStatusId, newStatus.name, newStatus.color, { 
        sortBy, 
        sortOrder, 
        priority: priorityFilter 
      });
      setMovingState(taskId, true);

      try {
        const result = await updateTask({ id: taskId, data: { statusId: toStatusId } }).unwrap();
        const responseStatusId = result?.data?.statusId || result?.data?.status?.id || result?.statusId;
        
        if (responseStatusId && responseStatusId !== toStatusId) {
          // Rollback
          moveTask(taskId, toStatusId, fromStatusId, fromStatusName, fromStatusColor, { 
            sortBy, 
            sortOrder, 
            priority: priorityFilter 
          });
          toast.warning("Failed to update task status: Status mismatch");
        } else {
          toast.success("Task status updated");
        }
      } catch (err) {
        console.error("Failed to update task status:", err);
        toast.error("Failed to update task status");
        // Rollback
        moveTask(taskId, toStatusId, fromStatusId, fromStatusName, fromStatusColor, { 
          sortBy, 
          sortOrder, 
          priority: priorityFilter 
        });
      } finally {
        setMovingState(taskId, false);
      }
    }
  }, [statuses, updateTask, moveTask, setMovingState, setActiveDragTask, sortBy, sortOrder, priorityFilter]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Fetching tasks...</p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto h-full pb-4 ">
        {statuses?.map((status: TaskStatus) => (
          <TaskColumn
            key={status?.id}
            status={status}
            projectId={projectId}
            parentTaskId={parentTaskId}
            sortBy={sortBy}
            sortOrder={sortOrder}
            priorityFilter={priorityFilter}
            borderColor={status?.color}
          />
        ))}
      </div>

      {/* Isolated: only TaskDragOverlay re-renders on drag start/end */}
      <TaskDragOverlay />
    </DndContext>
  );
});

TaskBoard.displayName = "TaskBoard";

export default TaskBoard;
