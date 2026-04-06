/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { memo, useCallback } from "react";
import Image from "next/image";
import React from "react";
import { toast } from "sonner";
import { FaCaretDown, FaCaretRight } from "react-icons/fa6";
import { AiOutlineDash } from "react-icons/ai";
import { BsCopy } from "react-icons/bs";

import AssignedLeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AssignedLead";
import { useGetLibraryIcon } from "@/hooks/useIcon";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";
import { Project } from "@/types/projects/Projects";

const iconOptions = [
  { value: "on-track",  component: OnTrackSVGComponent,  label: "On Track"  },
  { value: "at-risk",   component: AtRiskSVGComponent,   label: "At Risk"   },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

// ── Recursive Subtask Tree Component ──────────────────────────────────────────

const SubtaskTree = memo(({ 
  parentId, 
  dataMap, 
  expandedNodes, 
  loadingNodes,
  onToggle, 
  onCopy, 
  depth 
}: { 
  parentId: string; 
  dataMap: Record<string, any>; 
  expandedNodes: Set<string>; 
  loadingNodes: Set<string>;
  onToggle: (id: string) => void; 
  onCopy: (id: string) => void; 
  depth: number; 
}) => {
 
  const nodeInfo = dataMap[parentId];
  const isLoading = loadingNodes.has(parentId) || !nodeInfo;
  const children = nodeInfo?.tasks?.length ? nodeInfo.tasks : (nodeInfo?.subTasks || []);
  const error = nodeInfo?.error;

  // Indentation: 44px base + 20px per level
  const paddingLeft = 44 + depth * 20;

  if (error) {
    const errorMessage = (error as any)?.data?.message || (error as any)?.message || "Error loading tasks";
    return (
      <div
        className="h-[44px] flex items-center gap-2 px-3 text-sm text-red-500 italic border-b border-gray-100 font-medium"
        style={{ paddingLeft: `${paddingLeft}px` }}
        title={errorMessage}
      >
        <span className="truncate">{errorMessage}</span>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-[44px] flex items-center gap-2 px-3 border-b border-gray-100" style={{ paddingLeft: `${paddingLeft}px` }}>
        <div className="w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin shrink-0" />
        <span className="text-sm text-gray-400 italic">Finding tasks...</span>
      </div>
    );
  }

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
      {subtasks?.map((child: any) => {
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
              
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: child.color || "#6366f1" }} />
              <span className="text-sm text-gray-700 truncate flex-1" title={child.name}>
                {child.name}
              </span>

              <div className="shrink-0 relative group">
                <button
                  className="w-4 h-4 text-gray-400 hover:text-gray-700 transition-colors"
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
                loadingNodes={loadingNodes}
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

// ── Project Row ───────────────────────────────────────────────────────────────

const ProjectRow = memo(({ project, isExpanded, onToggle, isLoading }: any) => {
  const ProjectIcon = useGetLibraryIcon(project?.icon);
  const latestUpdate = project?.latestUpdate;

  const StatusIcon = React.useMemo(() => {
    if (!latestUpdate) return null;
    const option = iconOptions.find(opt => opt.value === latestUpdate?.updateType?.icon);
    return option ? option.component : null;
  }, [latestUpdate]);

  return (
    <div
      className="h-[44px] flex items-center justify-between gap-2 px-3 hover:bg-opacity-80 cursor-pointer transition-colors border-b border-gray-100"
      style={{ backgroundColor: `${project?.status?.color}20` }}
      onClick={() => onToggle(project?.id)}
    >
      <div className="flex items-center gap-2 min-w-0">
        <button className="shrink-0 w-4 h-4 flex items-center justify-center text-gray-500">
          {isLoading ? (
            <div className="w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          ) : isExpanded ? (
            <FaCaretDown className="w-4 h-4" />
          ) : (
            <FaCaretRight className="w-4 h-4" />
          )}
        </button>

        <div className="shrink-0 w-5 h-5 flex items-center justify-center text-gray-600">
          {ProjectIcon
            ? React.createElement(ProjectIcon, { className: "w-4 h-4" })
            : <div className="w-4 h-4 bg-gray-200 rounded" />}
        </div>
        <span className="text-sm text-gray-900 font-medium truncate" title={project?.name}>
          {project?.name}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {StatusIcon && (
          <div className="relative group">
            {React.createElement(StatusIcon, { className: "w-4 h-4" })}
            {latestUpdate && (
              <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {latestUpdate?.updateType?.name}
              </div>
            )}
          </div>
        )}
        <div className="relative group">
          <AiOutlineDash className="w-5 h-5 text-gray-500" />
          <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
            {project?.priority || "Normal"}
          </div>
        </div>
        <div className="relative group">
          {project?.lead?.avatarUrl ? (
            <div className="w-5 h-5 rounded-full overflow-hidden border border-gray-200">
              <Image src={project.lead.avatarUrl} alt={project.lead.displayName} width={20} height={20} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-5 h-5 flex items-center justify-center bg-gray-100 rounded-full">
              <AssignedLeadSVGComponent className="w-3.5 h-3.5" />
            </div>
          )}
          {project?.lead?.displayName && (
            <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
              {project.lead.displayName}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

ProjectRow.displayName = "ProjectRow";

// ── Main Component ────────────────────────────────────────────────────────────

const GanttProjectsTaskList = memo(({
  projects,
  onToggleNode,
  expandedNodes,
  ganttDataMap,
  loadingNodes,
  isLoading,
  isFetchingNextPage,
  hasMore,
  observerRef,
  scrollRef,
}: any) => {

  const handleCopyTaskUrl = useCallback((taskId: string) => {
    const url = `${window.location.origin}/task/${taskId}`;
    navigator.clipboard.writeText(url).then(() => toast.success("Task URL copied to clipboard"));
  }, []);

  return (
    <div className="w-full h-full border-r border-gray-200 flex flex-col bg-white overflow-hidden">
      <div className="h-[70px] border-b border-gray-200 flex items-center px-4 py-4 bg-white sticky top-0 z-10 shrink-0">
        <h3 className="text-[16px] font-semibold text-gray-900">Project Name</h3>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-auto scrollbar-thin"
      >
        {projects?.map((project: Project) => {
          const isExpanded = expandedNodes.has(project?.id);
          const isRootLoading = loadingNodes.has(project?.id);

          return (
            <React.Fragment key={project?.id}>
              <ProjectRow
                project={project}
                isExpanded={isExpanded}
                onToggle={onToggleNode}
                isLoading={isRootLoading}
              />

              {isExpanded && (
                <div className="bg-gray-50/10">
                  <SubtaskTree
                    parentId={project.id}
                    dataMap={ganttDataMap}
                    expandedNodes={expandedNodes}
                    loadingNodes={loadingNodes}
                    onToggle={onToggleNode}
                    onCopy={handleCopyTaskUrl}
                    depth={0}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Infinite scroll & loading indicators */}
        <div className="bg-white">
          {hasMore && observerRef && (
            <div key={projects?.length} ref={observerRef} className="h-1" />
          )}
          {isFetchingNextPage && (
            <div className="flex items-center justify-center py-4">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span className="ml-2 text-xs text-gray-500 font-medium">Loading more...</span>
            </div>
          )}
          {!hasMore && projects?.length > 0 && (
            <div className="py-4 text-center text-gray-400 text-xs italic border-t border-gray-50">
              No more projects
            </div>
          )}
          {isLoading && projects?.length === 0 && (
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