"use client";
import React, { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
} from "@dnd-kit/core";
import ProjectColumn from "./ProjectColumn";
import ProjectCard from "./ProjectCard";

interface Status {
  id: number;
  name: string;
  color: string;
  order: number;
}

interface Project {
  id: string;
  icon: string;
  name: string;
  tasks: number;
  fromDate: string;
  toDate: string;
  status: string;
}

const initialStatuses: Status[] = [
  { id: 1, name: "Brainstorm", color: "bg-purple-500", order: 1 },
  { id: 2, name: "To-do", color: "bg-lime-500", order: 2 },
  { id: 3, name: "In Progress", color: "bg-yellow-500", order: 3 },
  { id: 4, name: "In-check", color: "bg-fuchsia-500", order: 4 },
  { id: 5, name: "Done", color: "bg-green-500", order: 5 },
  { id: 6, name: "On-hold", color: "bg-red-500", order: 6 },
];

const demoProjects: Project[] = [
  {
    id: "1",
    icon: "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    name: "Project1",
    tasks: 8,
    fromDate: "2024-01-15",
    toDate: "2024-03-20",
    status: "Brainstorm",
  },
  {
    id: "2",
    icon: "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    name: "Project2",
    tasks: 12,
    fromDate: "2024-02-01",
    toDate: "2024-04-15",
    status: "Brainstorm",
  },
  {
    id: "3",
    icon: "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    name: "Project3",
    tasks: 6,
    fromDate: "2024-01-20",
    toDate: "2024-02-28",
    status: "Brainstorm",
  },
  {
    id: "4",
    icon: "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    name: "Project4",
    tasks: 10,
    fromDate: "2024-01-10",
    toDate: "2024-03-15",
    status: "Brainstorm",
  },
  {
    id: "5",
    icon: "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    name: "Project5",
    tasks: 15,
    fromDate: "2024-02-10",
    toDate: "2024-05-20",
    status: "To-do",
  },
  {
    id: "6",
    icon: "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    name: "Project6",
    tasks: 7,
    fromDate: "2024-01-25",
    toDate: "2024-03-10",
    status: "In Progress",
  },
];

const ProjectBoard: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(demoProjects);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const project = projects.find((p) => p.id === active.id);
    setActiveProject(project || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const projectId = active.id as string;
    const newStatus = over.id as string;

    setProjects((prev) =>
      prev.map((project) =>
        project.id === projectId ? { ...project, status: newStatus } : project
      )
    );

    setActiveProject(null);
  };

  const getProjectsByStatus = (status: string) => {
    return projects.filter((project) => project.status === status);
  };

  const getBorderColor = (color: string) => {
    const colorMap: { [key: string]: string } = {
      "bg-purple-500": "border-t-purple-500",
      "bg-lime-500": "border-t-lime-500",
      "bg-yellow-500": "border-t-yellow-500",
      "bg-fuchsia-500": "border-t-fuchsia-500",
      "bg-green-500": "border-t-green-500",
      "bg-red-500": "border-t-red-500",
    };
    return colorMap[color] || "border-t-gray-500";
  };

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {initialStatuses.map((status) => (
          <ProjectColumn
            key={status.id}
            status={status}
            projects={getProjectsByStatus(status.name)}
            borderColor={getBorderColor(status.color)}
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
