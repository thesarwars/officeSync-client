
"use client";
import React, { memo, useMemo } from "react";
import { useDraggable } from "@dnd-kit/core";
import Link from "next/link";
import { Task, TaskStatus } from "@/types/tasks/Tasks";
import { useIsTaskMoving } from "../TaskDataContext";
import TaskCardContent from "./TaskCardContent";

// ─── Props ────────────────────────────────────────────────────────────────────

interface TaskCardProps {
  task: Task;
  status: TaskStatus;
  isDragging?: boolean; // true when rendered inside DragOverlay
}

// ─── Shell — owns useDraggable, re-renders on every DnD pointer-move event ────
//
// useDraggable internally subscribes to DndContext. During a drag, the DnD
// context fires on every pointer-move event, re-rendering EVERY component that
// calls useDraggable() — regardless of which card is being dragged. This shell
// is intentionally thin so that re-renders are cheap (no icons/images/dates).
// The expensive TaskCardContent is guarded by memo and only re-renders when
// its props actually change (task data, or isDraggingSource boolean once).
const TaskCard = memo(({
  task,
  status,
  isDragging = false,
}: TaskCardProps) => {
  // Granular subscription — only THIS card re-renders when its own moving state changes.
  // Previously, useTaskMovingState() subscribed to the whole movingTaskIds Set,
  // causing ALL cards to re-render whenever ANY task started/stopped moving.
  const isMoving = useIsTaskMoving(task.id);

  // Stable data ref — prevents useDraggable from seeing a new object every render
  const draggableData = useMemo(() => ({ task }), [task]);

  const { attributes, listeners, setNodeRef, transform, isDragging: isDraggingSource } = useDraggable({
    id: task.id,
    data: draggableData,
    disabled: isMoving,
  });

  // Only the overlay card (isDragging=true) needs a transform applied.
  // The source ghost stays in place; DragOverlay handles mouse-following.
  const style = transform && isDragging
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(isMoving ? {} : listeners)}
      {...(isMoving ? {} : attributes)}
      className={`group cursor-grab ${isDraggingSource ? "cursor-grabbing" : ""}`}
    >
      <Link href={`/task/${task.id}`} className="block">
        <TaskCardContent
          task={task}
          status={status}
          isDragging={isDragging}
          isDraggingSource={isDraggingSource}
          isMoving={isMoving}
        />
      </Link>
    </div>
  );
});

TaskCard.displayName = "TaskCard";

export default TaskCard;
