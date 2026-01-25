/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState } from "react";
import Image from "next/image";
import { AiOutlineDash } from "react-icons/ai";
import { FaCaretDown, FaCaretRight } from "react-icons/fa6";
import React from "react";
import { toast } from "sonner";

import AssignedLeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AssignedLead";
import { BsCopy } from "react-icons/bs";

import { Project } from "@/types/projects/Projects";
import { useGetLibraryIcon } from "@/hooks/useIcon";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";

const iconOptions = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

interface GanttProjectsTaskListProps {
  projects: Project[];
  onExpandChange?: (expandedIds: string[]) => void;
  expandedProjects?: string[];
  ganttData?: unknown;
  isLoading?: boolean;
  error?: unknown;
}

const ProjectRow = ({
  project,
  isExpanded,
  toggleProject,
}: {
  project: Project;
  isExpanded: boolean;
  toggleProject: (id: string) => void;
}) => {
  const ProjectIcon = useGetLibraryIcon(project.icon);
  const latestUpdate = project.latestUpdate;
  
  const StatusIcon = React.useMemo(() => {
    if (!latestUpdate) return null;
    const option = iconOptions.find(opt => opt.value === latestUpdate.updateType.icon);
    return option ? option.component : null;
  }, [latestUpdate]);

  const truncateText = (text: string, maxLength: number = 18) => {
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  return (
    <div
      className="h-[44px] flex items-center justify-between gap-2 px-3 hover:bg-opacity-80 cursor-pointer transition-colors border-b border-gray-100"
      style={{ backgroundColor: `${project.status?.color}20` }}
      onClick={() => toggleProject(project.id)}
    >
      <div className="flex items-center gap-2">
        <button className="shrink-0 w-4 h-4 flex items-center justify-center text-gray-500">
          {isExpanded ? <FaCaretDown className="w-4 h-4" /> : <FaCaretRight className="w-4 h-4" />}
        </button>

        <div className="shrink-0 w-5 h-5 flex items-center justify-center text-gray-600">
          {ProjectIcon ? (
            React.createElement(ProjectIcon, { className: "w-4 h-4" })
          ) : (
            <div className="w-4 h-4 bg-gray-200 rounded" />
          )}
        </div>

        <span className="text-sm text-gray-900 font-medium shrink-0 min-w-0">
          {truncateText(project?.name)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {/* Status Icon with Tooltip */}
        <div className="shrink-0 relative group">
          <div className="shrink-0 w-4 h-4 flex items-center justify-center">
            {StatusIcon ? React.createElement(StatusIcon, { className: "w-4 h-4" }) : <div className="w-4 h-4 bg-gray-100 rounded-full" />}
          </div>
          {latestUpdate && (
            <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
              {latestUpdate?.updateType?.name}
            </div>
          )}
        </div>

        {/* Priority Icon with Tooltip */}
        <div className="shrink-0 relative group">
          <AiOutlineDash className="w-5 h-5 text-gray-500" />
          <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
            {project?.priority || "Normal"}
          </div>
        </div>

        {/* Lead with Avatar and Name */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="shrink-0 relative group">
            {project?.lead?.avatarUrl ? (
              <div className="w-5 h-5 rounded-full overflow-hidden border border-gray-200">
                <Image
                  src={project?.lead?.avatarUrl}
                  alt={project?.lead?.displayName}
                  width={20}
                  height={20}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-5 h-5 flex items-center justify-center bg-gray-100 rounded-full">
                <AssignedLeadSVGComponent className="w-3.5 h-3.5" />
              </div>
            )}
            {project?.lead?.displayName && (
              <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {project?.lead?.displayName}
              </div>
            )}
          </div>
       
        </div>
      </div>
    </div>
  );
};

const TaskRow = ({ task, onCopy }: { task: any; onCopy: (id: string) => void }) => {
  return (
    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 group">
      <div 
        className="w-3 h-3 rounded-full shrink-0" 
        style={{ backgroundColor: task?.color }}
      />
      <span className="text-sm text-gray-700 truncate flex-1">{task?.name}</span>
      <div className="shrink-0 relative group">
        <button 
          className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onCopy(task?.taskId || task?.id);
          }}
        >
          <BsCopy className="w-4 h-4" />
        </button>
        <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
          Copy task link
        </div>
      </div>
    </div>
  );
};

const GanttProjectsTaskList = ({
  projects,
  onExpandChange,
  expandedProjects: controlledExpandedProjects,
  ganttData,
  isLoading,
  error,
}: GanttProjectsTaskListProps) => {
  const gData = ganttData as any;
  const [internalExpandedProjects, setInternalExpandedProjects] = useState<string[]>([]);

  const handleCopyTaskUrl = (taskId: string) => {
    const url = `${window.location.origin}/task/${taskId}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success("Task URL copied to clipboard");
    });
  };

  const expandedProjects = controlledExpandedProjects ?? internalExpandedProjects;

  const toggleProject = (projectId: string) => {
    const newExpanded = expandedProjects.includes(projectId)
      ? expandedProjects.filter((id) => id !== projectId)
      : [projectId]; // Only allow one project expanded at a time

    if (onExpandChange) {
      onExpandChange(newExpanded);
    } else {
      setInternalExpandedProjects(newExpanded);
    }
  };

  return (
    <div className="w-full h-full border-r border-gray-200 flex flex-col bg-white overflow-hidden">
      <div className="h-[60px] border-b border-gray-200 flex items-center justify-between px-4 py-4 bg-white sticky top-0 z-10">
        <h3 className="text-[16px] font-semibold text-gray-900">Project Name</h3>
      </div>

      <div 
        className="flex-1 overflow-y-auto overflow-x-auto scrollbar-thin"
      >
        {projects.map((project) => {
          const isExpanded = expandedProjects.includes(project.id);
          const hasGanttData = project.id === gData?.projectId;

          return (
            <div key={project.id}>
              <ProjectRow project={project} isExpanded={isExpanded} toggleProject={toggleProject} />

              {isExpanded && (
                <div className="bg-gray-50/30">
                  {isLoading ? (
                    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 text-sm text-gray-500 italic border-b border-gray-100">
                      <div className="w-3 h-3 border-2 border-gray-300 border-t-transparent rounded-full animate-spin" />
                      Loading tasks...
                    </div>
                  ) : error ? (
                    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 text-sm text-red-500 italic border-b border-gray-100 font-medium">
                      Error loading tasks
                    </div>
                  ) : hasGanttData && gData?.tasks?.length > 0 ? (
                    <>
                      {gData?.tasks?.map((task: any) => (
                        <TaskRow key={task?.taskId} task={task} onCopy={handleCopyTaskUrl}  />
                      ))}
                    </>
                  ) : (
                    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 text-sm text-gray-600 italic border-b border-gray-100 font-medium">
                      No tasks available
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GanttProjectsTaskList;