"use client";
import React, { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { FiPlus } from "react-icons/fi";
import ProjectCard from "./ProjectCard";
import CreateProjectDrawer from "./CreateProjectDrawer";
import { ProjectStatus as Status, Project } from "@/types/projects/Projects";

interface ProjectColumnProps {
  status: Status;
  projects: Project[];
  borderColor: string;
}

const ProjectColumn: React.FC<ProjectColumnProps> = ({
  status,
  projects,
  borderColor,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { setNodeRef } = useDroppable({
    id: status.id, // Use ID for droppable
  });

  const getColorClasses = (color: string) => {
    // If it's a hex color, we'll use inline styles for the Dot and some other parts
    // but we can still map some defaults if it's one of the demo classes
    const colorMap: {
      [key: string]: {
        bg: string;
        border: string;
        text: string;
        dot: string;
        lengthbg: string;
      };
    } = {
      "bg-purple-500": { bg: "bg-purple-100", border: "border-purple-500", text: "text-purple-500", dot: "bg-purple-500", lengthbg: "bg-purple-200" },
      "bg-lime-500": { bg: "bg-lime-100", border: "border-lime-500", text: "text-lime-500", dot: "bg-lime-500", lengthbg: "bg-lime-200" },
      "bg-yellow-500": { bg: "bg-yellow-100", border: "border-yellow-500", text: "text-yellow-500", dot: "bg-yellow-500", lengthbg: "bg-yellow-200" },
      "bg-fuchsia-500": { bg: "bg-fuchsia-100", border: "border-fuchsia-500", text: "text-fuchsia-500", dot: "bg-fuchsia-500", lengthbg: "bg-fuchsia-200" },
      "bg-green-500": { bg: "bg-green-100", border: "border-green-500", text: "text-green-500", dot: "bg-green-500", lengthbg: "bg-green-200" },
      "bg-red-500": { bg: "bg-red-100", border: "border-red-500", text: "text-red-500", dot: "bg-red-500", lengthbg: "bg-red-200" },
    };

    if (colorMap[color]) return colorMap[color];

    // Fallback for hex colors - we'll compute some light version if possible or just use gray
    return {
      bg: "bg-gray-100",
      border: "border-gray-500",
      text: "text-gray-700",
      dot: "bg-gray-500",
      lengthbg: "bg-gray-200",
    };
  };

  const colorClasses = getColorClasses(status.color);
  const isHex = status.color.startsWith("#");

  return (
    <div
      ref={setNodeRef}
      className={`w-80 p-4 bg-white rounded-lg shadow-md border-t-2 shrink-0 ${!isHex ? borderColor : ""}`}
      style={isHex ? { borderTopColor: status?.color } : {}}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div
          className={`flex items-center gap-1 border rounded-full px-3 py-1 ${colorClasses?.border} ${colorClasses?.bg}`}
          style={isHex ? { borderColor: status?.color, backgroundColor: `${status?.color}15` } : {}}
        >
          <div
            className={`w-3 h-3 rounded-full border-2 ${colorClasses?.border} ${colorClasses?.bg}`}
            style={isHex ? { borderColor: status?.color, backgroundColor: `${status?.color}15` } : {}}
          >
            <div 
              className={`w-full h-full rounded-full ${colorClasses?.dot}`} 
              style={isHex ? { backgroundColor: status?.color } : {}}
            />
          </div>
          <span
            className={`font-medium flex items-center gap-3 ${colorClasses?.text}`}
            style={isHex ? { color: status?.color } : {}}
          >
            {status?.name}
            <span
              className={`text-gray-500 rounded-full w-5 h-5 text-xs flex items-center justify-center ${colorClasses?.lengthbg}`}
              style={isHex ? { backgroundColor: `${status?.color}30` } : {}}
            >
              {projects?.length}
            </span>
          </span>
        </div>
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <FiPlus className="w-4 h-4 text-[#2563eb]" />
        </button>
      </div>

      {/* Projects */}
      <div className="space-y-3">
        {projects?.map((project) => (
          <ProjectCard key={project?.id} project={project} />
        ))}
      </div>

      {/* CreateProjectDrawer */}
      <CreateProjectDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        initialStatusId={status?.id}
      />
    </div>
  );
};

export default ProjectColumn;
