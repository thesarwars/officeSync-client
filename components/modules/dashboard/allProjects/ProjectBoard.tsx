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
import ProjectColumn from "./ProjectColumn";
import ProjectCard from "./ProjectCard";
import { useUpdateProjectMutation } from "@/lib/api/projectsApi";
import { toast } from "sonner";
import { Project, ProjectStatus as Status } from "@/types/projects/Projects";
import { useProjectActions, useActiveDragProject, projectStore } from "./ProjectDataContext";

// ─── DragOverlay ──────────────────────────────────────────────────────────────
// Isolated subscriber: only this component re-renders when activeProject changes.
// ProjectBoard itself is completely shielded from drag-start / drag-end state changes.
const ProjectDragOverlay = memo(() => {
  const activeProject = useActiveDragProject();
  return (
    <DragOverlay>
      {activeProject ? (
        <ProjectCard project={activeProject} isDragging />
      ) : null}
    </DragOverlay>
  );
});

ProjectDragOverlay.displayName = "ProjectDragOverlay";

// ─── Board ────────────────────────────────────────────────────────────────────
interface ProjectBoardProps {
  projects?: Project[]; // Kept for compatibility, though not used in this view
  statuses: Status[];
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
  isLoading?: boolean;
}

const getBorderColor = (color: string) => {
  if (!color) return "border-t-gray-500";
  if (color.startsWith("#")) return ""; 
  
  const colorMap: Record<string, string> = {
    "bg-purple-500": "border-t-purple-500",
    "bg-lime-500": "border-t-lime-500",
    "bg-yellow-500": "border-t-yellow-500",
    "bg-fuchsia-500": "border-t-fuchsia-500",
    "bg-green-500": "border-t-green-500",
    "bg-red-500": "border-t-red-500",
  };
  return colorMap[color] || "border-t-gray-500";
};

const ProjectBoard = memo(({ 
  statuses,
  sortBy,
  sortOrder,
  priorityFilter,
  isLoading,
}: ProjectBoardProps) => {
  //console.log("🎨 [Render] ProjectBoard");

  // Do NOT add useState(activeProject) here — that would re-render ProjectBoard + all
  // ProjectColumn shells on every drag start/end. Instead, use the external store.
  const { moveProject, setMovingState, setActiveDragProject } = useProjectActions();
  const [updateProject] = useUpdateProjectMutation();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    // Write to external store — no component state update means no re-render of ProjectBoard
    setActiveDragProject((event.active.data.current as { project: Project })?.project || null);
  }, [setActiveDragProject]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;

    // Read active project synchronously from store — no stale closure issue
    const activeProject = projectStore.getState().activeProject;

    // Clear the overlay immediately before the async work
    setActiveDragProject(null);

    if (!over) return;

    const projectId = active.id as string;
    const overId = over.id as string;

    const newStatus = statuses?.find(s => s.id === overId || s.name === overId);

    if (newStatus && activeProject && activeProject.status?.id !== newStatus.id) {
      const fromStatusId = activeProject.status?.id || "";
      const fromStatusName = activeProject.status?.name || "";
      const fromStatusColor = activeProject.status?.color || "";
      const toStatusId = newStatus.id;

      // Optimistic Update
      moveProject(projectId, fromStatusId, toStatusId, newStatus.name, newStatus.color);
      setMovingState(projectId, true);

      try {
        const result = await updateProject({
          id: projectId,
          data: { statusId: toStatusId }
        }).unwrap();
        
        const responseStatusId = result?.data?.statusId || result?.data?.status?.id || result?.statusId;
        
        if (responseStatusId && responseStatusId !== toStatusId) {
          // Rollback
          moveProject(projectId, toStatusId, fromStatusId, fromStatusName, fromStatusColor);
          toast.warning("Failed to update project status: Status mismatch");
        } else {
          toast.success("Project status updated");
        }
      } catch (err) {
        console.error("Failed to update project status:", err);
        toast.error("Failed to update project status");
        // Rollback on error
        moveProject(projectId, toStatusId, fromStatusId, fromStatusName, fromStatusColor);
      } finally {
        setMovingState(projectId, false);
      }
    }
  }, [statuses, updateProject, moveProject, setMovingState, setActiveDragProject]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto h-full pb-4 scrollbar-thin scrollbar-thumb-gray-200">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-lg border border-dashed border-gray-200 min-h-[400px]">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Fetching projects...</p>
          </div>
        ) : (
          statuses?.map((status) => (
            <ProjectColumn
              key={status?.id}
              status={status}
              borderColor={getBorderColor(status?.color)}
              sortBy={sortBy}
              sortOrder={sortOrder}
              priorityFilter={priorityFilter}
            />
          ))
        )}
      </div>

      {/* Isolated: only ProjectDragOverlay re-renders on drag start/end */}
      <ProjectDragOverlay />
    </DndContext>
  );
});

ProjectBoard.displayName = "ProjectBoard";

export default ProjectBoard;
