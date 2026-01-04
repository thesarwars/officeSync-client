"use client";
import React, { useMemo } from "react";
import { useDraggable } from "@dnd-kit/core";
import Image from "next/image";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import CalenderSVGComponent from "@/public/assets/dashboard-svg/Calender";
import { FaArrowRight } from "react-icons/fa";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { Project } from "@/types/projects/Projects";
import { BsInfoSquare } from "react-icons/bs";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";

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

  const { data: tasksData } = useGetAllTasksQuery({ projectId: project.id });
  const tasksCount = tasksData?.length || 0;

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return "---";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const ProjectIcon = useMemo(() => {
    if (!project.icon) return null;
    return getLibraryIcon(project.icon);
  }, [project.icon]);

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
            <div className="w-6 h-6 flex items-center justify-center">
              {ProjectIcon ? (
                React.createElement(ProjectIcon, { className: "w-6 h-6 text-blue-600" })
              ) : (
                <div className="w-6 h-6 bg-gray-100 rounded-lg" />
              )}
            </div>
            <span className="font-medium text-gray-900 truncate max-w-[120px]" title={project.name}>
              {project.name}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <TasksSVGComponent />
            <span className="text-sm text-gray-600">{tasksCount}</span>
          </div>
        </div>

        {/* Second Row: Date Range */}
        <div className="flex items-center gap-2">
          <CalenderSVGComponent />
          <span className="text-sm text-gray-600">
            {formatDate(project.startDate)}
          </span>
          <FaArrowRight className="w-3 h-3 text-gray-400" />
          <CalenderSVGComponent color={"#2563eb"} />
          <span className="text-sm text-gray-600">
            {formatDate(project.endDate)}
          </span>
        </div>

        {/* Third Row: Icons and Avatar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative group">
              {/* <Image
                src="/assets/dashboard-svg/ProjectsIcon/priority.png"
                alt={project.priority}
                width={20}
                height={20}
                className="w-5 h-5 cursor-pointer"
              /> */}
               <BsInfoSquare className="w-4 h-4" color="#2563eb" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 capitalize">
                {project.priority}
              </div>
            </div>
            
            {/* <Image
              src="/assets/dashboard-svg/ProjectsIcon/Stage.png"
              alt="Stage"
              width={16}
              height={16}
              className="w-4 h-4 "
            /> */}
              <LabelSVGComponent className="w-4 h-4" color="#2563eb" />
              <AtRiskSVGComponent className="w-4 h-4"/>
          </div>
          
          <div className="flex -space-x-3">
            {/* Lead Avatar */}
            {project.lead && (
              <div className="relative group">
                <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-100 flex items-center justify-center">
                  {project.lead.avatarUrl ? (
                    <Image
                      src={project.lead.avatarUrl}
                      alt={project.lead.displayName}
                      width={32}
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIconSVGComponent className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {project.lead.displayName} (Lead)
                </div>
              </div>
            )}

            {/* Members Avatars (up to 2) */}
            {project.assignees?.slice(0, 2).map((member, idx) => (
              <div key={member.id || `member-${idx}`} className="relative group">
                <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-100 flex items-center justify-center">
                  {member.avatarUrl ? (
                    <Image
                      src={member.avatarUrl}
                      alt={member.displayName}
                      width={32}
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIconSVGComponent className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {member.displayName}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
