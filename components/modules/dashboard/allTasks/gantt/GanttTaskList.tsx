/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { memo, useCallback } from "react";
import { FaCaretDown, FaCaretRight } from "react-icons/fa6";
import { AiOutlineDash } from "react-icons/ai";
import { BsCopy } from "react-icons/bs";
import { toast } from "sonner";
import { Task } from "@/types/tasks/Tasks";

interface GanttTaskListProps {
  tasks: Task[];
  onToggleNode: (taskId: string) => void;
  expandedNodes: Set<string>;
  ganttDataMap: Record<string, any>;
  loadingNodes: Set<string>;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasMore: boolean;
  observerRef: any;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
}

const truncateText = (text: string, maxLength = 18) =>
  text?.length > maxLength ? text.slice(0, maxLength) + "..." : text;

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
  const children = nodeInfo?.tasks || [];
  const isLoading = loadingNodes.has(parentId);
  const error = nodeInfo?.error;

  // Indentation: 44px base + 20px per level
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

// ── Main Sidebar List Component ───────────────────────────────────────────────

// ── Sidebar Task Item Component ──────────────────────────────────────────────

const GanttTaskSidebarItem = memo(({ 
  task, 
  onToggle, 
  onCopy, 
  isExpanded, 
  isLoading 
}: { 
  task: Task; 
  onToggle: (id: string) => void; 
  onCopy: (id: string) => void; 
  isExpanded: boolean; 
  isLoading: boolean;
}) => {
  return (
    <div
      className="h-[44px] flex items-center justify-between gap-2 px-3 hover:bg-opacity-80 cursor-pointer transition-colors border-b border-gray-100"
      style={{ backgroundColor: `${task?.status?.color}20` }}
      onClick={() => onToggle(task.id)}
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
        <span className="text-sm font-medium text-gray-900 truncate">
          {truncateText(task.name)}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="shrink-0 relative group">
          <AiOutlineDash className="w-5 h-5 text-gray-600" />
          <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
            {task?.priority || "Normal"}
          </div>
        </div>
        <div className="shrink-0 relative group">
          <button
            className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors"
            onClick={(e) => { e.stopPropagation(); onCopy(task.id); }}
          >
            <BsCopy className="w-4 h-4" />
          </button>
          <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
            Copy link
          </div>
        </div>
      </div>
    </div>
  );
});

GanttTaskSidebarItem.displayName = "GanttTaskSidebarItem";


// ── Main Sidebar List Component ───────────────────────────────────────────────

const GanttTaskList = ({
  tasks,
  onToggleNode,
  expandedNodes,
  ganttDataMap,
  loadingNodes,
  isLoading,
  isFetchingNextPage,
  hasMore,
  observerRef,
  scrollRef,
}: GanttTaskListProps) => {

  const handleCopyTaskUrl = useCallback((taskId: string) => {
    const url = `${window.location.origin}/task/${taskId}`;
    navigator.clipboard.writeText(url).then(() =>
      toast.success("Task URL copied to clipboard")
    );
  }, []);

  return (
    <div className="w-full h-full border-r border-gray-200 flex flex-col bg-white overflow-hidden">
      <div className="h-[70px] border-b border-gray-200 flex items-center justify-between px-4 py-4 bg-white sticky top-0 z-10 shrink-0">
        <h3 className="text-[16px] font-semibold text-gray-900">Task Name</h3>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-auto scrollbar-thin"
      >
        {tasks?.map((task) => {
          const isExpanded = expandedNodes.has(task.id);
          const rootData = ganttDataMap[task.id];
          const isRootLoading = loadingNodes.has(task.id);

          return (
            <React.Fragment key={task.id}>
              {/* Top-level Root Task Row */}
              <GanttTaskSidebarItem
                task={task}
                onToggle={onToggleNode}
                onCopy={handleCopyTaskUrl}
                isExpanded={isExpanded}
                isLoading={isRootLoading}
              />

              {/* Recursive Children Panel */}
              {isExpanded && (
                <div className="bg-gray-50/10">
                  {rootData?.tasks?.length > 0 || rootData?.labels?.length > 0 ? (
                    <SubtaskTree
                      parentId={task.id}
                      dataMap={ganttDataMap}
                      expandedNodes={expandedNodes}
                      loadingNodes={loadingNodes}
                      onToggle={onToggleNode}
                      onCopy={handleCopyTaskUrl}
                      depth={0}
                    />
                  ) : !loadingNodes.has(task.id) && (
                    <div className="h-[44px] flex items-center gap-2 px-3 pl-11 text-sm text-gray-400 italic border-b border-gray-100 font-medium">
                      No subtasks
                    </div>
                  )}
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Loading & Infinite Scroll UI */}
        <div className="bg-white">
          {hasMore && observerRef && (
            <div key={tasks?.length} ref={observerRef} className="h-1" />
          )}

          {isFetchingNextPage && (
            <div className="flex items-center justify-center py-4">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span className="ml-2 text-xs text-gray-500">Loading more...</span>
            </div>
          )}

          {!hasMore && tasks?.length > 0 && (
            <div className="py-4 text-center text-gray-400 text-[10px] italic">
              No more tasks
            </div>
          )}

          {isLoading && tasks?.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-gray-500 italic">Task loading...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const arePropsEqual = (prev: GanttTaskListProps, next: GanttTaskListProps) => {
  return (
    prev.isLoading === next.isLoading &&
    prev.isFetchingNextPage === next.isFetchingNextPage &&
    prev.hasMore === next.hasMore &&
    prev.tasks === next.tasks &&
    prev.expandedNodes === next.expandedNodes &&
    prev.loadingNodes === next.loadingNodes &&
    prev.ganttDataMap === next.ganttDataMap
  );
};

export default memo(GanttTaskList, arePropsEqual);