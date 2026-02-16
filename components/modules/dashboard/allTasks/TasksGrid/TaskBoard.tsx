"use client";
import React, { useState } from "react";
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
import { useTaskData } from "../TaskDataContext";
import { useMemo } from "react";

interface TaskBoardProps {
  statuses: TaskStatus[];
  projectId?: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
}


const TaskBoard: React.FC<TaskBoardProps> = ({ 
  statuses, 
  projectId, 
  sortBy, 
  sortOrder, 
  priorityFilter 
}) => {
  const { tasksByStatus, moveTask, setMovingState } = useTaskData();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [updateTask] = useUpdateTaskMutation();

  const allTasks = useMemo(() => {
    return Object.values(tasksByStatus).flatMap(s => s.data);
  }, [tasksByStatus]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = allTasks.find((p) => p.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveTask(null);
      return;
    }

    const taskId = active.id as string;
    const newStatusId = over.id as string;
    const oldStatusId = activeTask?.status?.id;

    if (newStatusId === oldStatusId) {
      setActiveTask(null);
      return;
    }

    // Context-based Optimistic Update
    moveTask(taskId, oldStatusId!, newStatusId, { 
      sortBy, 
      sortOrder, 
      priority: priorityFilter 
    });
    setMovingState(taskId, true);

    try {
      const result = await updateTask({ id: taskId, data: { statusId: newStatusId } }).unwrap();
      const responseStatusId = result?.data?.status?.id || result?.statusId;
      
      if (responseStatusId && responseStatusId !== newStatusId) {
        // Rollback context
        if (oldStatusId) {
          moveTask(taskId, newStatusId, oldStatusId, { 
            sortBy, 
            sortOrder, 
            priority: priorityFilter 
          });
        }
        toast.warning("Failed to update task status: Status mismatch");
      } else {
        toast.success("Task status updated");
      }
    } catch (err) {
      console.error("Failed to update task status:", err);
      toast.error("Failed to update task status");
      // Rollback context
      if (oldStatusId) {
        moveTask(taskId, newStatusId, oldStatusId, { 
          sortBy, 
          sortOrder, 
          priority: priorityFilter 
        });
      }
    } finally {
      setMovingState(taskId, false);
    }

    setActiveTask(null);
  };

  const getBorderColor = (color: string) => {
    return { borderTopColor: color };
  };

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto h-full pb-4 ">
        {statuses?.map((status) => (
          <TaskColumn
            key={status?.id}
            status={status}
            projectId={projectId}
            sortBy={sortBy}
            sortOrder={sortOrder}
            priorityFilter={priorityFilter}
            style={getBorderColor(status?.color)}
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
};

export default TaskBoard;
