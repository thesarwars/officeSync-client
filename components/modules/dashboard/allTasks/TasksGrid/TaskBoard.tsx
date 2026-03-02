"use client";
import React, { useCallback, useState, memo } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
} from "@dnd-kit/core";
import TaskColumn from "./TaskColumn";
import TaskCard from "./TaskCard";

import { Task, TaskStatus } from "@/types/tasks/Tasks";
import { useUpdateTaskMutation } from "@/lib/api/tasksApi";
import { toast } from "sonner";
import { useTaskActions, useTaskMovingState } from "../TaskDataContext";

interface TaskBoardProps {
  statuses: TaskStatus[];
  projectId?: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
}



const TaskBoard = memo(({ 
  statuses, 
  projectId, 
  sortBy, 
  sortOrder, 
  priorityFilter,
}: TaskBoardProps) => {
  // console.log("🎨 [Render] TaskBoard");
  const { moveTask } = useTaskActions();
  const { setMovingState } = useTaskMovingState();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [updateTask] = useUpdateTaskMutation();

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveTask((event.active.data.current as { task: Task })?.task || null);
  }, []);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveTask(null);
      return;
    }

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
          // Rollback context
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
        // Rollback context
        moveTask(taskId, toStatusId, fromStatusId, fromStatusName, fromStatusColor, { 
          sortBy, 
          sortOrder, 
          priority: priorityFilter 
        });
      } finally {
        setMovingState(taskId, false);
      }
    }

    setActiveTask(null);
  }, [statuses, activeTask, updateTask, moveTask, setMovingState, sortBy, sortOrder, priorityFilter]);

  return (
    <DndContext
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
            sortBy={sortBy}
            sortOrder={sortOrder}
            priorityFilter={priorityFilter}
            borderColor={status?.color}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask && activeTask?.status ? (
          <TaskCard task={activeTask} status={activeTask?.status} isDragging />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
});

TaskBoard.displayName = "TaskBoard";

export default TaskBoard;
