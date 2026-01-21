"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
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

interface ProjectBoardProps {
  projects: Project[];
  statuses: Status[];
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

const ProjectBoard: React.FC<ProjectBoardProps> = ({ projects: initialProjects, statuses }) => {
  const [localProjects, setLocalProjects] = useState<Project[]>(initialProjects);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [updateProject] = useUpdateProjectMutation();

  useEffect(() => {
    setLocalProjects(initialProjects);
  }, [initialProjects]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const project = localProjects.find((p) => p.id === active.id);
    setActiveProject(project || null);
  }, [localProjects]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveProject(null);
      return;
    }

    const projectId = active.id as string;
    const overId = over.id as string;

    // overId could be a status ID (from column)
    const newStatus = statuses.find(s => s.id === overId || s.name === overId);

    if (newStatus && activeProject && activeProject.status?.id !== newStatus.id) {
      const oldProjects = [...localProjects];
      
      // Optimistic update: move the card instantly in the local state
      setLocalProjects((prev) =>
        prev?.map((p) =>
          p?.id === projectId
            ? {
                ...p,
                status: {
                  ...p.status,
                  id: newStatus.id,
                  name: newStatus.name,
                  color: newStatus.color,
                },
              }
            : p
        )
      );

      try {
        await updateProject({
          id: projectId,
          data: { statusId: newStatus.id }
        }).unwrap();
        toast.success("Project status updated");
      } catch (err) {
        // Rollback: if the API call fails, revert to the previous state
        setLocalProjects(oldProjects);
        console.error("Failed to update project status:", err);
        toast.error("Failed to update project status");
      }
    }

    setActiveProject(null);
  }, [localProjects, statuses, activeProject, updateProject]);

  const projectsByStatus = useMemo(() => {
    const grouped: Record<string, Project[]> = {};
    statuses.forEach((status) => {
      grouped[status.id] = localProjects?.filter((project) => project?.status?.id === status.id) || [];
    });
    return grouped;
  }, [localProjects, statuses]);

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto h-full pb-4">
        {statuses?.map((status) => (
          <ProjectColumn
            key={status?.id}
            status={status}
            projects={projectsByStatus[status.id] || []}
            borderColor={getBorderColor(status?.color)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeProject ? (
          <ProjectCard project={activeProject} isDragging />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default ProjectBoard;

