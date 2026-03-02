/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useMemo, memo, useCallback } from "react";
import Image from "next/image";
import { AiOutlineDash } from "react-icons/ai";
import { FaCaretDown, FaCaretRight } from "react-icons/fa6";
import React from "react";
import { toast } from "sonner";

import AssignedLeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AssignedLead";
import { BsCopy } from "react-icons/bs";

import { useGetLibraryIcon } from "@/hooks/useIcon";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";

import { Project } from "@/types/projects/Projects";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useProjectStatusData } from "../../../../../hooks/projects/useProjectStatusData";

const iconOptions = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

interface ProjectRowProps {
  project: Project;
  isExpanded: boolean;
  toggleProject: (id: string) => void;
}

const ProjectRow = memo(({
  project,
  isExpanded,
  toggleProject,
}: ProjectRowProps) => {
 //console.log("🎨 [Render] GanttProjectRow");
  const ProjectIcon = useGetLibraryIcon(project?.icon);
  const latestUpdate = project?.latestUpdate;
  
  const StatusIcon = React.useMemo(() => {
    if (!latestUpdate) return null;
    const option = iconOptions?.find(opt => opt?.value === latestUpdate?.updateType?.icon);
    return option ? option.component : null;
  }, [latestUpdate]);

  const truncateText = (text: string, maxLength: number = 18) => {
    return text?.length > maxLength ? text?.slice(0, maxLength) + "..." : text;
  };

  return (
    <div
      className="h-[44px] flex items-center justify-between gap-2 px-3 hover:bg-opacity-80 cursor-pointer transition-colors border-b border-gray-100"
      style={{ backgroundColor: `${project?.status?.color}20` }}
      onClick={() => toggleProject(project?.id)}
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
});

ProjectRow.displayName = "ProjectRow";

const TaskRow = memo(({ task, onCopy }: { task: any; onCopy: (id: string) => void }) => {
//console.log("🎨 [Render] TaskRow");
  return (
    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100">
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
});

TaskRow.displayName = "TaskRow";

interface GanttProjectsTaskListProps {
  statusFilter: string;
  statuses: any[];
  onToggleProject?: (projectId: string) => void;
  expandedProjects?: Set<string>;
  ganttData?: any;
  isLoading?: boolean;
  error?: any;
  sortBy?: string;
  sortOrder?: string;
  prioritySort?: string;
}

const GanttProjectsTaskList = memo(({
  statusFilter,
  statuses,
  onToggleProject,
  expandedProjects: controlledExpandedProjects,
  ganttData,
  isLoading: isGanttLoading,
  error: ganttError,
  sortBy,
  sortOrder,
  prioritySort,
}: GanttProjectsTaskListProps) => {
  //console.log("🎨 [Render] GanttProjectsTaskList");
  const gData = ganttData as any;
  const [internalExpandedProjects, setInternalExpandedProjects] = useState<Set<string>>(new Set());
  
  // Infinite Scroll State
  const statusId = useMemo(() => statusFilter !== "All" ? statuses?.find(s => s.name === statusFilter)?.id : "all", [statusFilter, statuses]);

  // Use the unified hook (generalized for Gantt)
  const { projects: rawProjects, hasMore, isFetching, isLoading, fetchNextPage, isFetchingNextPage } = useProjectStatusData({
    statusId: statusId as string,
    limit: 15,
    sortBy,
    sortOrder,
  });

  const projects = useMemo(() => {
    const result = [...rawProjects];
    if (prioritySort) {
      const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
      result.sort((a: Project, b: Project) => {
        const pA = a.priority?.toLowerCase() || "";
        const pB = b.priority?.toLowerCase() || "";
        if (prioritySort === "High") return (priorityOrder[pB] || 0) - (priorityOrder[pA] || 0);
        if (prioritySort === "Low") return (priorityOrder[pA] || 0) - (priorityOrder[pB] || 0);
        if (prioritySort === "Medium") {
           const mediumSizedOrder: Record<string, number> = { medium: 3, high: 2, low: 1 };
           return (mediumSizedOrder[pB] || 0) - (mediumSizedOrder[pA] || 0);
        }
        return 0;
      });
    }
    return result;
  }, [rawProjects, prioritySort]);

  // Infinite scroll hook
  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore,
    isLoading: isFetching,
  });

  const handleCopyTaskUrl = useCallback((taskId: string) => {
    const url = `${window.location.origin}/task/${taskId}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success("Task URL copied to clipboard");
    });
  }, []);

  const expandedProjectsSet = controlledExpandedProjects ?? internalExpandedProjects;

  const toggleProject = useCallback((projectId: string) => {
    if (onToggleProject) {
        onToggleProject(projectId);
    } else {
        setInternalExpandedProjects(prev => {
            const next = new Set(prev);
            if (next.has(projectId)) {
                next.delete(projectId);
            } else {
                next.clear(); 
                next.add(projectId);
            }
            return next;
        });
    }
  }, [onToggleProject]);

  return (
    <div className="w-full h-full border-r border-gray-200 flex flex-col bg-white overflow-hidden">
      <div className="h-[60px] border-b border-gray-200 flex items-center justify-between px-4 py-4 bg-white sticky top-0 z-10">
        <h3 className="text-[16px] font-semibold text-gray-900">Project Name</h3>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-auto scrollbar-thin">
        {/* Initial Loading State */}
        {isLoading && projects?.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center py-12">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="mt-3 text-sm text-gray-500 font-medium">Loading projects...</span>
          </div>
        )}

        {projects?.map((project) => {
          const isExpanded = expandedProjectsSet.has(project?.id);
          const hasGanttData = project?.id === gData?.projectId;

          return (
            <div key={project.id}>
              <ProjectRow project={project} isExpanded={isExpanded} toggleProject={toggleProject} />

              {isExpanded && (
                <div className="bg-gray-50/30">
                  {isGanttLoading ? (
                    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 text-sm text-gray-500 italic border-b border-gray-100">
                      <div className="w-3 h-3 border-2 border-gray-300 border-t-transparent rounded-full animate-spin" />
                      Loading tasks...
                    </div>
                  ) : ganttError ? (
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

        {/* Infinite scroll sentinel */}
        {hasMore && projects?.length > 0 && observerRef && <div key={projects?.length} ref={observerRef} className="h-1" />}
        
        {/* Pagination Loading indicator */}
        {isFetchingNextPage && (
          <div className="flex items-center justify-center py-4 bg-white">
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="ml-2 text-xs text-gray-500 font-medium">Loading more...</span>
          </div>
        )}

        {!hasMore && projects?.length > 0 && (
          <div className="flex items-center justify-center py-4 text-gray-400 text-xs italic border-t border-gray-50 bg-white">
            No more projects
          </div>
        )}

        {!isLoading && projects?.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-gray-500">
            <span className="text-sm">No projects found</span>
          </div>
        )}
      </div>
    </div>
  );
});

GanttProjectsTaskList.displayName = "GanttProjectsTaskList";

export default GanttProjectsTaskList;