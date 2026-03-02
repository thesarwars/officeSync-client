"use client";
import React, { memo, useCallback } from "react";
import { useDraggable } from "@dnd-kit/core";
import Image from "next/image";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import CalenderSVGComponent from "@/public/assets/dashboard-svg/Calender";
import { FaArrowRight } from "react-icons/fa";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { Project } from "@/types/projects/Projects";
// import { BsInfoSquare } from "react-icons/bs";
import { useGetLibraryIcon } from "@/hooks/useIcon";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";
import { AiOutlineDash } from "react-icons/ai";
import { useProjectData } from "./ProjectDataContext";
import { Eye } from "lucide-react";
import Link from "next/link";

const iconOptions = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

interface ProjectCardProps {
  project: Project;
  isDragging?: boolean;
}

const ProjectCard = memo(({
  project,
  isDragging = false,
}: ProjectCardProps) => {
  // console.log(`📄 [Render] ProjectCard: ${project?.name}`);
  const { movingProjectIds } = useProjectData();
  const isMoving = movingProjectIds.has(project.id);

  const { attributes, listeners, setNodeRef, transform, isDragging: isDraggingSource } = useDraggable({
    id: project.id,
    data: { project },
    disabled: isMoving, // Disable dragging while moving
  });

  const tasksCount = project?.taskCount || 0;
  
  const latestUpdate = project?.latestUpdate;
  
  const StatusIcon = React.useMemo(() => {
    if (!latestUpdate) return null;
    const option = iconOptions?.find(opt => opt?.value === latestUpdate?.updateType?.icon);
    return option ? option.component : null;
  }, [latestUpdate]);

  // When using DragOverlay, we don't want the source item to follow the mouse.
  // The DragOverlay component handles the movement of the active item.
  // If we are currently dragging this card (isDraggingSource), we make it invisible.
  const style = transform && isDragging
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const formatDate = useCallback((dateString: string | undefined | null) => {
    if (!dateString) return "---";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }, []);

  const ProjectIcon = useGetLibraryIcon(project?.icon);
  const firstLabel = project?.activeLabels?.[0];
  const LabelIcon = useGetLibraryIcon(firstLabel?.icon);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(isMoving ? {} : listeners)}
      {...(isMoving ? {} : attributes)}
      className={`w-full border border-gray-200 p-3 rounded-lg bg-white transition-all duration-200 ${
        isDraggingSource ? "opacity-40 border-dashed border-blue-400" : ""
      } ${
        isMoving 
          ? "opacity-60 cursor-not-allowed animate-pulse shadow-inner border-blue-300 ring-1 ring-blue-100" 
          : "cursor-grab active:cursor-grabbing hover:shadow-md"
      } ${isDragging ? "opacity-100 shadow-xl ring-2 ring-blue-500 z-50 scale-[1.02]" : ""}`}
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
            <span className="font-medium text-gray-900 truncate max-w-[120px]" title={project?.name}>
              {project?.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <TasksSVGComponent />
              <span className="text-sm text-gray-600">{tasksCount}</span>
            </div>
            <Link 
              href={`/project/${project?.id}`}
              className="p-1 hover:bg-blue-50 rounded-md transition-colors text-gray-400 hover:text-blue-600"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()} // Prevent drag when clicking link
            >
              <Eye size={16} />
            </Link>
          </div>
        </div>

        {/* Second Row: Date Range */}
        <div className="flex items-center gap-2">
          <CalenderSVGComponent />
          <span className="text-sm text-gray-600">
            {formatDate(project?.startDate)}
          </span>
          <FaArrowRight className="w-3 h-3 text-gray-400" />
          <CalenderSVGComponent color={"#2563eb"} />
          <span className="text-sm text-gray-600">
            {formatDate(project?.endDate)}
          </span>
        </div>

        {/* Third Row: Icons and Avatar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative group">
              <AiOutlineDash className="w-5 h-5" color="#2563eb" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 capitalize">
                {project?.priority}
              </div>
            </div>

            {/* Label Icon with Tooltip */}
            {LabelIcon && (
              <div className="relative group">
                {React.createElement(LabelIcon, {
                  className: "w-4 h-4 cursor-help",
                  style: { color: firstLabel?.color || "#2563eb" }
                })}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {firstLabel?.name}
                </div>
              </div>
            )}

            {/* Status Update Icon with Tooltip */}
            {StatusIcon && (
              <div className="relative group">
                {React.createElement(StatusIcon, { className: "w-4 h-4 cursor-help" })}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {latestUpdate?.updateType?.name}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex -space-x-3">
            {/* Lead Avatar */}
            {project?.lead && (
              <div className="relative group">
                <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-100 flex items-center justify-center">
                  {project?.lead?.avatarUrl ? (
                    <Image
                      src={project?.lead?.avatarUrl}
                      alt={project?.lead?.displayName}
                      width={32}
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIconSVGComponent className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {project?.lead?.displayName} (Lead)
                </div>
              </div>
            )}

            {/* Members Avatars (up to 2) */}
            {project?.assignees?.slice(0, 2).map((member, idx) => (
              <div key={member?.id || `member-${idx}`} className="relative group">
                <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-100 flex items-center justify-center">
                  {member?.avatarUrl ? (
                    <Image
                      src={member?.avatarUrl}
                      alt={member?.displayName}
                      width={32}
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIconSVGComponent className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {member?.displayName}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

ProjectCard.displayName = "ProjectCard";

export default ProjectCard;
