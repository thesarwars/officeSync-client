/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

/**
 * GanttTabContent (Tasks module)
 * 
 * ARCHITECTURE (Recursive & Optimized)
 * ─────────────────────────────────────
 * • expandedNodes: Set of task IDs that are expanded.
 * • Subscriber pattern: Each expanded ID gets a <TaskGanttQuerySubscriber />.
 * • ganttDataMap: Maps task ID -> { data, isLoading, error, tasks, labels }.
 * • visibleRows: Recursively built by walking the tasks and their expansions.
 */

import React, { memo, useMemo, useState, useCallback } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttTaskList from "../gantt/GanttTaskList";
import TaskGanttQuerySubscriber from "@/components/shared/gantt/components/TaskGanttQuerySubscriber";
import { GanttVisibleRow, GanttLabelItem } from "@/components/shared/gantt/types";
import { useTaskStatusData } from "@/hooks/tasks/useTaskStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import {
  useUpdateTaskDurationInGanttMutation,
  useDeleteTaskLabelEventMutation,
} from "@/lib/api/tasksApi";

// ─── Helper: recursive renderer ──────────────────────────────────────────────

function mapToGanttLabelItems(labels: any[]): GanttLabelItem[] {
  const items: GanttLabelItem[] = [];
  for (const lbl of labels) {
    // Nested format (Gantt API contains an events array)
    if (lbl.events && Array.isArray(lbl.events)) {
      for (const ev of lbl.events) {
        items.push({
          id: lbl.labelId || lbl.id,
          eventId: ev.eventId || ev.id,
          name: lbl.name,
          color: lbl.color,
          icon: lbl.icon,
          activeFrom: ev.activeFrom || ev.startDate || ev.startTime
        });
      }
    } 
    // Flat format (activeLabels or internal task labels list)
    else if (lbl.activeFrom || lbl.startDate || lbl.startTime) {
      items.push({
        id: lbl.id || lbl.labelId,
        eventId: lbl.eventId || lbl.id,
        name: lbl.name,
        color: lbl.color,
        icon: lbl.icon,
        activeFrom: lbl.activeFrom || lbl.startDate || lbl.startTime
      });
    }
  }
  return items;
}

function insertSubtaskRows(
  targetId: string,
  dataMap: Record<string, any>,
  expandedNodes: Set<string>,
  seenIds: Set<string>,
  rows: GanttVisibleRow[],
  rootParentId: string
) {
  if (seenIds.has(targetId)) return;
  seenIds.add(targetId);

  const nodeData = dataMap[targetId];
  if (!nodeData) return;

  // Filter tasks: Only show actual subtasks, and exclude the parent itself 
  // if it's returned in the tasks list.
  const subtasks = (nodeData.tasks || []).filter((sub: any) => {
    const subId = sub.taskId || sub.id;
    return subId !== targetId && (sub.isSubTask === true || sub.parentId === targetId);
  });
  

  // 1. Subtasks
  for (const sub of subtasks) {
    const subId = sub.taskId || sub.id;
    rows.push({
      type: 'subtask',
      id: subId,
      name: sub.name,
      startDate: sub.startTime || null,
      endDate: sub.endTime || null,
      color: sub.color || '#6366f1',
      parentId: targetId,
      rootParentId,
      isLoading: expandedNodes.has(subId) && dataMap[subId]?.isLoading,
      labels: mapToGanttLabelItems(sub.labels || dataMap[subId]?.labels || []),
    });

    if (expandedNodes.has(subId)) {
      insertSubtaskRows(subId, dataMap, expandedNodes, seenIds, rows, subId);
    }
  }

}

// ─── Main Component ──────────────────────────────────────────────────────────

const GanttTabContent = memo(({
  projectId,
  sortBy,
  sortOrder,
  priorityFilter,
}: any) => {
  const [isGanttSidebarOpen, setIsGanttSidebarOpen] = useState(true);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [ganttDataMap, setGanttDataMap] = useState<Record<string, any>>({});
  const [prevProjectId, setPrevProjectId] = useState(projectId);

  // Reset state during render when project changes to avoid cascading renders
  if (projectId !== prevProjectId) {
    setPrevProjectId(projectId);
    setExpandedNodes(new Set());
    setGanttDataMap({});
  }

  // Stable callback for subscribers
  const handleDataReceived = useCallback((taskId: string, data: any, isLoading: boolean, error: any) => {
    setGanttDataMap(prev => {
      const current = prev[taskId];
      // Skip update if parameters are identical to prevent a render storm
      if (
        current?.data === data && 
        current?.isLoading === isLoading && 
        current?.error === error
      ) return prev;

      return {
        ...prev,
        [taskId]: { 
          data, 
          isLoading, 
          error, 
          tasks: data?.tasks || [], 
          labels: data?.labels || [] 
        }
      };
    });
  }, []);

  const onToggleNode = useCallback((taskId: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  }, []);

  // Root task list
  const { tasks, hasMore, isFetching, isLoading, fetchNextPage, isFetchingNextPage } =
    useTaskStatusData({
      statusId: "all",
      projectId,
      limit: 15,
      sortBy,
      sortOrder,
      priority: priorityFilter,
      parentOnly: true,
    });

  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore,
    isLoading: isFetching || isLoading,
  });

  const [updateTaskDuration] = useUpdateTaskDurationInGanttMutation();
  const [deleteLabelEvent] = useDeleteTaskLabelEventMutation();

  // ── visibleRows Logic ──────────────────────────────────────────────────────

  const visibleRows = useMemo((): GanttVisibleRow[] => {
    const rows: GanttVisibleRow[] = [];
    const seenIds = new Set<string>();

    for (const task of tasks) {
      const isExpanded = expandedNodes.has(task.id);
      const nodeInfo = ganttDataMap[task.id];

      // Prioritize task startTime/startDate from the detailed response, 
      // then parent project dates from the same response, then main list dates.
      const detailedData = nodeInfo?.data;
      const displayStart = 
        detailedData?.startTime || detailedData?.startDate || 
        task.startDate || (task as any).startTime || 
        new Date();
      
      const displayEnd = 
        detailedData?.endTime || detailedData?.endDate || 
        task.endDate || (task as any).endTime || 
        null;

      rows.push({
        type: 'task',
        id: task.id,
        name: task.name,
        startDate: displayStart,
        endDate: displayEnd,
        color: task?.status?.color || '#6366f1',
        variant: 'parent',
        rootParentId: task.id,
        isLoading: isExpanded && nodeInfo?.isLoading,
        isExpanded: isExpanded,
        labels: isExpanded ? mapToGanttLabelItems(nodeInfo?.labels || []) : [],
      });

      if (isExpanded) {
        insertSubtaskRows(task.id, ganttDataMap, expandedNodes, seenIds, rows, task.id);
      }
    }

    return rows;
  }, [tasks, expandedNodes, ganttDataMap]);

  return (
    <div className="flex-1 overflow-hidden min-h-0">
      {/* Dynamic Subscribers Wrapper */}
      <div className="hidden">
        {Array.from(expandedNodes).map(id => (
          <TaskGanttQuerySubscriber 
            key={id} 
            taskId={id} 
            onDataReceived={handleDataReceived} 
          />
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
        {/* Mobile Header */}
        <div className="shrink-0 border-b border-gray-100 flex items-center px-4 py-2 xl:hidden">
          <button
            onClick={() => setIsGanttSidebarOpen(!isGanttSidebarOpen)}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-all text-sm font-medium border border-gray-200"
          >
            {isGanttSidebarOpen ? <BsLayoutSidebarInset className="w-4 h-4" /> : <BsLayoutSidebar className="w-4 h-4" />}
            <span>{isGanttSidebarOpen ? 'Hide List' : 'Show List'}</span>
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden min-h-0 relative">
          <div
            className={`absolute xl:relative z-20 bg-white shadow-xl xl:shadow-none transition-all duration-300 ease-in-out border-r border-gray-200 h-full overflow-hidden ${
              isGanttSidebarOpen ? "translate-x-0 w-[240px] xl:w-[280px]" : "-translate-x-full xl:translate-x-0 xl:w-0"
            }`}
          >
            <GanttTaskList
              tasks={tasks}
              onToggleNode={onToggleNode}
              expandedNodes={expandedNodes}
              ganttDataMap={ganttDataMap}
              isLoading={isLoading}
              isFetchingNextPage={isFetchingNextPage}
              hasMore={hasMore}
              observerRef={observerRef}
            />
          </div>

          {isGanttSidebarOpen && (
            <div
              className="absolute inset-0 bg-black/20 z-10 xl:hidden animate-in fade-in duration-200"
              onClick={() => setIsGanttSidebarOpen(false)}
            />
          )}

          <div className="flex-1 h-full overflow-hidden">
            <GanttView
              visibleRows={visibleRows}
              onUpdateTaskDuration={(params) => updateTaskDuration(params)}
              onDeleteLabelEvent={async (params) => { await deleteLabelEvent(params).unwrap(); }}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

GanttTabContent.displayName = "GanttTabContent";

export default GanttTabContent;
