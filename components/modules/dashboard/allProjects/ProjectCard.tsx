"use client";
import React from "react";
import { useDraggable } from "@dnd-kit/core";
import Image from "next/image";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import CalenderSVGComponent from "@/public/assets/dashboard-svg/Calender";
import { FaArrowRight } from "react-icons/fa";

interface Project {
  id: string;
  icon: string;
  name: string;
  tasks: number;
  fromDate: string;
  toDate: string;
  status: string;
}

interface ProjectCardProps {
  project: Project;
  isDragging?: boolean;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isDragging = false,
}) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: project.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`w-full border border-gray-200 p-3 rounded-lg bg-white cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="space-y-4">
        {/* First Row: Project Info and Tasks */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src={project.icon}
              alt={project.name}
              width={24}
              height={24}
              className="w-6 h-6"
            />
            <span className="font-medium text-gray-900">{project.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <TasksSVGComponent />
            <span className="text-sm text-gray-600">{project.tasks}</span>
          </div>
        </div>

        {/* Second Row: Date Range */}
        <div className="flex items-center gap-2">
          <CalenderSVGComponent />
          <span className="text-sm text-gray-600">
            {formatDate(project.fromDate)}
          </span>
          <FaArrowRight className="w-3 h-3 text-gray-400" />
          <CalenderSVGComponent color={"#2563eb"} />
          <span className="text-sm text-gray-600">
            {formatDate(project.toDate)}
          </span>
        </div>

        {/* Third Row: Icons and Avatar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src="/assets/dashboard-svg/ProjectsIcon/priority.png"
              alt="Priority"
              width={16}
              height={16}
              className="w-5 h-5 "
            />
            <Image
              src="/assets/dashboard-svg/ProjectsIcon/Stage.png"
              alt="Stage"
              width={16}
              height={16}
              className="w-5 h-5 "
            />
            <Image
              src="/assets/dashboard-svg/ProjectsIcon/Heading.png"
              alt="Heading"
              width={16}
              height={16}
              className="w-full h-full "
            />
          </div>
          <div className="flex -space-x-3">
            {[1, 2, 3].map((num) => (
              <Image
                key={num}
                src={`/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/profile${num}.png`}
                alt={`Avatar ${num}`}
                width={24}
                height={24}
                className="w-8 h-8 rounded-full border-2 border-white"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
