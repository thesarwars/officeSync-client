"use client";
import React, { useState, useCallback } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
} from "@dnd-kit/core";
import ProjectColumn from "./ProjectColumn";
import ProjectCard from "./ProjectCard";
import { useUpdateProjectMutation } from "@/lib/api/projectsApi";
import { toast } from "sonner";
import { Project, ProjectStatus as Status } from "@/types/projects/Projects";
import { useProjectData } from "./ProjectDataContext";

interface ProjectBoardProps {
  projects?: Project[];
  statuses: Status[];
  sortBy?: string;
  sortOrder?: string;
  prioritySort?: string;
  isLoading?: boolean;
}

const getBorderColor = (color: string) => {
  if (!color) return "border-t-gray-500";
  // If it's a hex color, return it directly for style or map if needed
  // But here it's used in a class. Let's return a default if it's not a known class
  if (color.startsWith("#")) return ""; // Will use inline style if needed, but the current UI uses classes
  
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

const ProjectBoardContent: React.FC<ProjectBoardProps> = ({ 
  statuses,
  sortBy,
  sortOrder,
  prioritySort,
  isLoading,
}) => {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const { moveProject } = useProjectData();
  const [updateProject] = useUpdateProjectMutation();

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveProject((event.active.data.current as { project: Project })?.project || null);
  }, []);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveProject(null);
      return;
    }

    const projectId = active.id as string;
    const overId = over.id as string;

    const newStatus = statuses.find(s => s.id === overId || s.name === overId);

    if (newStatus && activeProject && activeProject.status?.id !== newStatus.id) {
      const fromStatusId = activeProject.status?.id || "";
      const fromStatusName = activeProject.status?.name || "";
      const fromStatusColor = activeProject.status?.color || "";
      const toStatusId = newStatus.id;

      // Optimistic update
      moveProject(projectId, fromStatusId, toStatusId, newStatus.name, newStatus.color);

      try {
        const result = await updateProject({
          id: projectId,
          data: { statusId: toStatusId }
        }).unwrap();
        
        // Handle case where server assigned a different status than expected
        const responseStatusId = result?.data?.statusId || result?.data?.status?.id || result?.statusId;
        
        if (responseStatusId && responseStatusId !== toStatusId) {
          // Rollback to original status
          moveProject(projectId, toStatusId, fromStatusId, fromStatusName, fromStatusColor);
          toast.warning("Failed to update project status: Status mismatch");
        } else {
          toast.success("Project status updated");
        }
      } catch (err) {
        console.error("Failed to update project status:", err);
        toast.error("Failed to update project status");
        
        // Rollback optimistic update
        moveProject(projectId, toStatusId, fromStatusId, fromStatusName, fromStatusColor);
      }
    }

    setActiveProject(null);
  }, [statuses, activeProject, updateProject, moveProject]);

  return (
    <DndContext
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
              prioritySort={prioritySort}
            />
          ))
        )}
      </div>

      <DragOverlay>
        {activeProject ? (
          <ProjectCard project={activeProject} isDragging />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

const ProjectBoard: React.FC<ProjectBoardProps> = (props) => {
  return (
      <ProjectBoardContent {...props} />
  );
};

export default ProjectBoard;

