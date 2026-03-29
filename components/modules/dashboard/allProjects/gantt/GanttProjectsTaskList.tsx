/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { memo, useCallback } from "react";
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

const iconOptions = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

const truncateText = (text: string, maxLength = 18) =>
  text?.length > maxLength ? text?.slice(0, maxLength) + "..." : text;

// ── Recursive Subtask Tree Component ──────────────────────────────────────────

const SubtaskTree = memo(({ 
  parentId, 
  dataMap, 
  expandedNodes, 
  onToggle, 
  onCopy, 
  depth 
}: { 
  parentId: string; 
  dataMap: Record<string, any>; 
  expandedNodes: Set<string>; 
  onToggle: (id: string) => void; 
  onCopy: (id: string) => void; 
  depth: number; 
}) => {
  const nodeInfo = dataMap[parentId];
  const children = nodeInfo?.tasks || [];
  const isLoading = nodeInfo?.isLoading;
  const error = nodeInfo?.error;

  // Base padding matches project row (pl-11) + nesting depth
  const paddingLeft = 44 + depth * 20;

  if (error) {
    return (
      <div className="h-[44px] flex items-center gap-2 px-3 text-sm text-red-500 italic border-b border-gray-100 font-medium" style={{ paddingLeft: `${paddingLeft}px` }}>
        Error loading tasks
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-[44px] flex items-center gap-2 px-3 border-b border-gray-100" style={{ paddingLeft: `${paddingLeft}px` }}>
        <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin shrink-0" />
        <span className="text-sm text-gray-400 italic">Loading...</span>
      </div>
    );
  }

  // Filter: Ensure we never render the parent itself as a child (prevents infinite recursion)
  const subtasks = children.filter((child: any) => {
    const childId = child.taskId || child.id;
    return childId !== parentId;
  });

  if (subtasks.length === 0) {
    return (
      <div className="h-[44px] flex items-center gap-2 px-3 text-sm text-gray-400 italic border-b border-gray-100 font-medium" style={{ paddingLeft: `${paddingLeft}px` }}>
        No subtasks
      </div>
    );
  }

  return (
    <>
      {subtasks.map((child: any) => {
        const childId = child.taskId || child.id;
        const isExpanded = expandedNodes.has(childId);
        
        return (
          <React.Fragment key={childId}>
            <div
              className="h-[44px] flex items-center gap-2 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100"
              style={{ paddingLeft: `${paddingLeft}px`, paddingRight: "12px" }}
              onClick={() => onToggle(childId)}
            >
              <button className="shrink-0 w-4 h-4 flex items-center justify-center text-gray-500">
                {isExpanded ? <FaCaretDown className="w-4 h-4" /> : <FaCaretRight className="w-4 h-4" />}
              </button>
              
              <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: child.color || "#6366f1" }} />
              <span className="text-sm text-gray-700 truncate flex-1">
                {truncateText(child.name)}
              </span>

              <div className="shrink-0 relative group">
                <button
                  className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors"
                  onClick={(e) => { e.stopPropagation(); onCopy(childId); }}
                >
                  <BsCopy className="w-4 h-4" />
                </button>
                <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  Copy link
                </div>
              </div>
            </div>

            {isExpanded && (
              <SubtaskTree
                parentId={childId}
                dataMap={dataMap}
                expandedNodes={expandedNodes}
                onToggle={onToggle}
                onCopy={onCopy}
                depth={depth + 1}
              />
            )}
          </React.Fragment>
        );
      })}
    </>
  );
});

SubtaskTree.displayName = "SubtaskTree";

// ── Project Row Component ─────────────────────────────────────────────────────

const ProjectRow = memo(({ project, isExpanded, toggleProject, ganttLoading }: any) => {
  const ProjectIcon = useGetLibraryIcon(project?.icon);
  const latestUpdate = project?.latestUpdate;

  const StatusIcon = React.useMemo(() => {
    if (!latestUpdate) return null;
    const option = iconOptions?.find(opt => opt?.value === latestUpdate?.updateType?.icon);
    return option ? option.component : null;
  }, [latestUpdate]);

  return (
    <div
      className="h-[44px] flex items-center justify-between gap-2 px-3 hover:bg-opacity-80 cursor-pointer transition-colors border-b border-gray-100"
      style={{ backgroundColor: `${project?.status?.color}20` }}
      onClick={() => toggleProject(project?.id)}
    >
      <div className="flex items-center gap-2">
        <button className="shrink-0 w-4 h-4 flex items-center justify-center text-gray-500">
          {isExpanded ? (
            ganttLoading ? (
              <div className="w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <FaCaretDown className="w-4 h-4" />
            )
          ) : (
            <FaCaretRight className="w-4 h-4" />
          )}
        </button>
        <div className="shrink-0 w-5 h-5 flex items-center justify-center text-gray-600">
          {ProjectIcon ? React.createElement(ProjectIcon, { className: "w-4 h-4" }) : <div className="w-4 h-4 bg-gray-200 rounded" />}
        </div>
        <span className="text-sm text-gray-900 font-medium shrink-0 min-w-0">
          {truncateText(project?.name)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="shrink-0 relative group">
          <div className="shrink-0 w-4 h-4 flex items-center justify-center">
            {StatusIcon && React.createElement(StatusIcon, { className: "w-4 h-4" })}
          </div>
          {latestUpdate && (
            <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
              {latestUpdate?.updateType?.name}
            </div>
          )}
        </div>
        <div className="shrink-0 relative group">
          <AiOutlineDash className="w-5 h-5 text-gray-500" />
          <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
            {project?.priority || "Normal"}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="shrink-0 relative group">
            {project?.lead?.avatarUrl ? (
              <div className="w-5 h-5 rounded-full overflow-hidden border border-gray-200">
                <Image src={project?.lead?.avatarUrl} alt={project?.lead?.displayName} width={20} height={20} className="w-full h-full object-cover" />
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

// ── Main Component ───────────────────────────────────────────────────────────

const GanttProjectsTaskList = memo(({
  projects,
  expandedProjects,
  onToggleProject,
  isLoading,
  isFetching,
  isFetchingNextPage,
  hasMore,
  observerRef,
  ganttApiData,
  ganttLoading,
  ganttFetching,
  expandedProjectId,
  ganttError,
  expandedNodes,
  onToggleNode,
  ganttDataMap,
}: any) => {

  const handleCopyTaskUrl = useCallback((taskId: string) => {
    const url = `${window.location.origin}/task/${taskId}`;
    navigator.clipboard.writeText(url).then(() => toast.success("Task URL copied to clipboard"));
  }, []);

  return (
    <div className="w-full h-full border-r border-gray-200 flex flex-col bg-white overflow-hidden">
      <div className="h-[70px] border-b border-gray-200 flex items-center justify-between px-4 py-4 bg-white sticky top-0 z-10 shrink-0">
        <h3 className="text-[16px] font-semibold text-gray-900">Project Name</h3>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-auto scrollbar-thin">
        {projects?.map((project: Project) => {
          const isExpanded = expandedProjects.has(project?.id);
          const isProjectLoading = project?.id === expandedProjectId && (ganttLoading || ganttFetching);
          const isDataReady = isExpanded && project.id === expandedProjectId && !!ganttApiData && ganttApiData?.project?.id === project.id;

          return (
            <div key={project?.id}>
              <ProjectRow
                project={project}
                isExpanded={isExpanded}
                toggleProject={onToggleProject}
                ganttLoading={isProjectLoading}
              />

              {isExpanded && (
                <div className="bg-gray-50/10">
                  {ganttError ? (
                    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 text-sm text-red-500 italic border-b border-gray-100 font-medium">
                      Error loading tasks
                    </div>
                  ) : isProjectLoading ? (
                    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 border-b border-gray-100">
                      <div className="w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin shrink-0" />
                      <span className="text-sm text-gray-400 italic">Finding tasks...</span>
                    </div>
                  ) : isDataReady ? (
                    <>
                      {ganttApiData?.tasks?.length > 0 || ganttApiData?.labels?.length > 0 ? (
                        ganttApiData?.tasks?.map((task: any) => {
                          const taskId = task.taskId || task.id;
                          const isSubExpanded = expandedNodes.has(taskId);
                          const subData = ganttDataMap[taskId];

                          return (
                            <React.Fragment key={taskId}>
                              <div
                                className="h-[44px] flex items-center gap-2 px-3 pl-11 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100"
                                onClick={() => onToggleNode(taskId)}
                              >
                                <button className="shrink-0 w-4 h-4 flex items-center justify-center text-gray-500">
                                  {subData?.isLoading ? (
                                    <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                                  ) : isSubExpanded ? (
                                    <FaCaretDown className="w-4 h-4" />
                                  ) : (
                                    <FaCaretRight className="w-4 h-4" />
                                  )}
                                </button>
                                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: task?.color || "#6366f1" }} />
                                <span className="text-sm text-gray-700 truncate flex-1">{task?.name}</span>
                                <div className="shrink-0 relative group">
                                  <button
                                    className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors"
                                    onClick={(e) => { e.stopPropagation(); handleCopyTaskUrl(taskId); }}
                                  >
                                    <BsCopy className="w-4 h-4" />
                                  </button>
                                  <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                                    Copy link
                                  </div>
                                </div>
                              </div>

                              {/* Deep Nested Subtasks */}
                              {isSubExpanded && (
                                <SubtaskTree
                                  parentId={taskId}
                                  dataMap={ganttDataMap}
                                  expandedNodes={expandedNodes}
                                  onToggle={onToggleNode}
                                  onCopy={handleCopyTaskUrl}
                                  depth={1}
                                />
                              )}
                            </React.Fragment>
                          );
                        })
                      ) : (
                        <div className="h-[44px] flex items-center gap-2 px-3 pl-11 text-sm text-gray-400 italic border-b border-gray-100 font-medium">
                          No tasks found
                        </div>
                      )}
                    </>
                  ) : !ganttLoading && !ganttFetching ? (
                    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 text-sm text-gray-600 italic border-b border-gray-100 font-medium">
                      No tasks found
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          );
        })}

        {/* Loading & Infinite Scroll UI */}
        <div className="bg-white">
          {hasMore && observerRef && (
            <div key={projects?.length} ref={observerRef} className="h-1" />
          )}

          {isFetchingNextPage && (
            <div className="flex items-center justify-center py-4 bg-white">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span className="ml-2 text-xs text-gray-500 font-medium">Loading more...</span>
            </div>
          )}

          {!hasMore && projects?.length > 0 && (
            <div className="py-4 text-center text-gray-400 text-xs italic border-t border-gray-50">
              No more projects
            </div>
          )}

          {(isLoading || (isFetching && !isFetchingNextPage)) && projects?.length === 0 && (
            <div className="flex-1 min-h-[400px] flex flex-col items-center justify-center py-20">
              <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span className="mt-3 text-sm text-gray-500 font-medium">Loading projects...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

GanttProjectsTaskList.displayName = "GanttProjectsTaskList";

export default GanttProjectsTaskList;