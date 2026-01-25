"use client";
import React, { useEffect, useState } from "react";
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

interface TaskBoardProps {
  tasks: Task[];
  statuses: TaskStatus[];
}


const TaskBoard: React.FC<TaskBoardProps> = ({ tasks: initialTasks, statuses }) => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [updateTask] = useUpdateTaskMutation();

  // Keep internal state in sync with props
  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((p) => p.id === active.id);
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

    const newStatus = statuses.find((s) => s.id === newStatusId);

    // Optimistic Update
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId && newStatus ? { ...task, status: newStatus } : task
      )
    );

    try {
      await updateTask({ id: taskId, data: { statusId: newStatusId } }).unwrap();
      toast.success("Task status updated");
    } catch (err) {
      console.error("Failed to update task status:", err);
      toast.error("Failed to update task status");
      // Rollback
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId && activeTask ? { ...task, status: activeTask.status } : task
        )
      );
    }

    setActiveTask(null);
  };

  const getTaskByStatusId = (statusId: string) => {
    return tasks.filter((task) => task.status?.id === statusId);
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
            tasks={getTaskByStatusId(status?.id)}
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
