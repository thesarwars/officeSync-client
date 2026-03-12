"use client";
import React, { memo, useMemo } from "react";
import { useDraggable } from "@dnd-kit/core";
import Link from "next/link";
import { Project } from "@/types/projects/Projects";
import { useIsProjectMoving } from "./ProjectDataContext";
import ProjectCardContent from "./ProjectCardContent";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProjectCardProps {
  project: Project;
  isDragging?: boolean; // true when rendered inside DragOverlay
}

// ─── Shell — owns useDraggable, re-renders on every DnD pointer-move event ────
//
// useDraggable internally subscribes to DndContext. During a drag, the DnD
// context fires on every pointer-move event, re-rendering EVERY component that
// calls useDraggable() — regardless of which card is being dragged. This shell
// is intentionally thin so that re-renders are cheap (no icons/images/dates).
// The expensive ProjectCardContent is guarded by memo and only re-renders when
// its props actually change (project data, or isDraggingSource boolean once).
const ProjectCard = memo(({
  project,
  isDragging = false,
}: ProjectCardProps) => {
  // Granular subscription — only THIS card re-renders when its own moving state changes.
  // Previously, useProjectMovingState() subscribed to the whole movingProjectIds Set,
  // causing ALL cards to re-render whenever ANY project started/stopped moving.
  const isMoving = useIsProjectMoving(project.id);

  // Stable data ref — prevents useDraggable from seeing a new object every render
  const draggableData = useMemo(() => ({ project }), [project]);

  const { attributes, listeners, setNodeRef, transform, isDragging: isDraggingSource } = useDraggable({
    id: project.id,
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
      <Link href={`/project/${project.id}`} className="block">
        <ProjectCardContent
          project={project}
          isDragging={isDragging}
          isDraggingSource={isDraggingSource}
          isMoving={isMoving}
        />
      </Link>
    </div>
  );
});

ProjectCard.displayName = "ProjectCard";

export default ProjectCard;
