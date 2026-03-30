/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

/**
 * GanttTabContent (Tasks module)
 * 
 * ARCHITECTURE (Recursive & Optimized)
 * ─────────────────────────────────────
 * • expandedNodes: Set of task IDs that are expanded.
 * • Subscriber pattern: Each expanded ID gets a <TaskGanttQuerySubscriber />.
 * • ganttDataMap: Maps task ID -> { data, error, tasks, labels }.
 * • visibleRows: Recursively built by walking the tasks and their expansions.
 */

import React, { memo, useState, useCallback, useMemo, useRef } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttTaskList from "../gantt/GanttTaskList";
import { GanttLabelItem, GanttVisibleRow } from "@/components/shared/gantt/types";
import { useTaskStatusData } from "@/hooks/tasks/useTaskStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { normalizeDate } from "@/components/shared/gantt/hooks/useGanttTimeline";
import {
  useUpdateTaskDurationInGanttMutation,
  useDeleteTaskLabelEventMutation,
} from "@/lib/api/tasksApi";
import {
  GANTT_ROW_STATUS_EVENT,
  GanttRowStatusDetail,
} from "@/components/shared/gantt/hooks/useGanttInteractions";
import TaskGanttQuerySubscriber from "@/components/shared/gantt/components/TaskGanttQuerySubscriber";

const EMPTY_LABELS: GanttLabelItem[] = [];

// ─── Helper: recursive renderer ──────────────────────────────────────────────

function mapToGanttLabelItems(labels: any[]): GanttLabelItem[] {
  const items: GanttLabelItem[] = [];
  for (const lbl of labels) {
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
    } else if (lbl.activeFrom || lbl.startDate || lbl.startTime) {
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
  rootParentId: string,
  stableLabelsMap: Map<string, GanttLabelItem[]>,
  rowCache: Map<string, GanttVisibleRow>,
  nextCache: Map<string, GanttVisibleRow>
) {
  if (seenIds.has(targetId)) return;
  seenIds.add(targetId);

  const nodeData = dataMap[targetId];
  if (!nodeData) return;

  const subtasks = (nodeData.tasks || []).filter((sub: any) => {
    const subId = sub.taskId || sub.id;
    return subId !== targetId && (sub.isSubTask === true || sub.parentId === targetId);
  });

  for (const sub of subtasks) {
    const subId = sub.taskId || sub.id;
    const nodeInfo = dataMap[subId];
    const detailedData = nodeInfo?.data;
    const rootTask = detailedData?.task;

    const rawStart = 
      rootTask?.startTime || rootTask?.startDate || 
      detailedData?.startTime || detailedData?.startDate || 
      sub.startTime || sub.startDate;
    const sStart = normalizeDate(rawStart);
    
    const rawEnd = 
      rootTask?.endTime || rootTask?.endDate || 
      detailedData?.endTime || detailedData?.endDate || 
      sub.endTime || sub.endDate;
    const sEnd = normalizeDate(rawEnd);

    const sLabels = stableLabelsMap.get(subId) || EMPTY_LABELS;

    // ── Identity Preservation (Subtasks) ─────────────────────────────
    const prevSubRow = rowCache.get(subId);
    let sRow: GanttVisibleRow;

    const isMatch = 
      prevSubRow && 
      prevSubRow.type === 'subtask' &&
      prevSubRow.name === sub.name && 
      normalizeDate(prevSubRow.startDate)?.getTime() === sStart?.getTime() && 
      normalizeDate(prevSubRow.endDate)?.getTime()   === sEnd?.getTime() &&
      prevSubRow.labels === sLabels;

    if (isMatch) {
      sRow = prevSubRow!;
    } else {
      sRow = {
        type: 'subtask',
        id: subId,
        name: sub.name,
        startDate: sStart,
        endDate: sEnd,
        color: sub.color || '#6366f1',
        parentId: targetId,
        rootParentId,
        isLoading: false,
        labels: sLabels,
      };
    }

    rows.push(sRow);
    nextCache.set(subId, sRow);

    if (expandedNodes.has(subId)) {
      insertSubtaskRows(subId, dataMap, expandedNodes, seenIds, rows, subId, stableLabelsMap, rowCache, nextCache);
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
  // loadingNodes: Used by the SIDEBAR to show spinners.
  // Not used by visibleRows (Gantt Chart), so it won't cause render storms.
  const [loadingNodes, setLoadingNodes] = useState<Set<string>>(new Set());

  const loadingIdsRef = useRef<Set<string>>(new Set());
  const rowCacheRef = useRef<Map<string, GanttVisibleRow>>(new Map());
  const [prevProjectId, setPrevProjectId] = useState(projectId);

  // Stable "Today" for fallbacks to avoid 1970 jumps
  const STABLE_TODAY = useMemo(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
  }, []);

  // Reset state during render when project changes to avoid cascading renders
  if (projectId !== prevProjectId) {
    setPrevProjectId(projectId);
    setExpandedNodes(new Set());
    setGanttDataMap({});
    setLoadingNodes(new Set());
  }

  // Stable callback for subscribers
  const handleDataReceived = useCallback((taskId: string, data: any, isLoading: boolean, error: any) => {
    // ── Loading state → DOM event (no React re-render) ────────────────────────
    // GANTT_ROW_STATUS_EVENT is already used by the drag system.
    // Here we reuse it for expansion loading indicators.
    const wasLoading = loadingIdsRef.current.has(taskId);
    if (isLoading !== wasLoading) {
      if (isLoading) {
        loadingIdsRef.current.add(taskId);
        setLoadingNodes(prev => new Set(prev).add(taskId));
      } else {
        loadingIdsRef.current.delete(taskId);
        setLoadingNodes(prev => {
          const next = new Set(prev);
          next.delete(taskId);
          return next;
        });
      }
      
      // Dispatch directly to the specific row — zero React re-renders
      window.dispatchEvent(
        new CustomEvent(GANTT_ROW_STATUS_EVENT, {
          detail: { id: taskId, isUpdating: isLoading } as GanttRowStatusDetail,
        })
      );
    }

    // ── Data state → React state (only when real data changes) ───────────────
    // Skip entirely while still loading — data is null anyway
    if (isLoading) return;

    setGanttDataMap(prev => {
      const current = prev[taskId];
      // Skip update if data and error haven't changed
      if (current?.data === data && current?.error === error) return prev;
      
      return {
        ...prev,
        [taskId]: {
          data,
          error,
          tasks:  data?.tasks  || [],
          // Roots have labels at the top of the transformed response
          labels: mapToGanttLabelItems(data?.labels || []),
        },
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

  const handleUpdateTaskDuration = useCallback((params: any) => {
    return updateTaskDuration(params);
  }, [updateTaskDuration]);

  const handleDeleteLabelEvent = useCallback((params: any) => {
    return deleteLabelEvent(params).unwrap();
  }, [deleteLabelEvent]);

  // Stable labels map — keyed by task ID
  const stableLabelsMap = useMemo(() => {
    const map = new Map<string, GanttLabelItem[]>();
    for (const [id, nodeData] of Object.entries(ganttDataMap)) {
      if (nodeData?.labels) {
        map.set(id, nodeData.labels);
      }
    }
    return map;
  }, [ganttDataMap]);

  // ── visibleRows Logic ──────────────────────────────────────────────────────
  // const renderCountRef = useRef(0);
  const visibleRows = useMemo((): GanttVisibleRow[] => {
    // renderCountRef.current++;
    // if (process.env.NODE_ENV === 'development') {
    //   console.log(`[GanttPerformance] Calculating visibleRows (Tasks). Iteration: ${renderCountRef.current}`);
    // }
    
    const rows: GanttVisibleRow[] = [];
    const seenIds = new Set<string>();
    const nextCache = new Map<string, GanttVisibleRow>();

    for (const task of tasks) {
      const isExpanded = expandedNodes.has(task.id);
      const nodeInfo = ganttDataMap[task.id];

      const detailedData = nodeInfo?.data;
      const rootTask = detailedData?.task;

      const rawStart = 
        rootTask?.startTime || rootTask?.startDate || 
        detailedData?.startTime || detailedData?.startDate || 
        task.startDate || (task as any).startTime || 
        STABLE_TODAY;
      const displayStart = normalizeDate(rawStart) || STABLE_TODAY;
      
      const displayEndRaw = 
        rootTask?.endTime || rootTask?.endDate || 
        detailedData?.endTime || detailedData?.endDate || 
        task.endDate || (task as any).endTime;
      
      const displayEnd = normalizeDate(displayEndRaw);

      const labels = isExpanded ? (stableLabelsMap.get(task.id) || EMPTY_LABELS) : EMPTY_LABELS;

      // ── Identity Preservation ───────────────────────────────────────────
      const prevRow = rowCacheRef.current.get(task.id);
      let row: GanttVisibleRow;

      const isMatch = 
        prevRow && 
        prevRow.type === 'task' &&
        prevRow.name === task.name && 
        (prevRow.startDate instanceof Date ? prevRow.startDate.getTime() : normalizeDate(prevRow.startDate)?.getTime()) === displayStart.getTime() && 
        (prevRow.endDate instanceof Date ? prevRow.endDate.getTime() : normalizeDate(prevRow.endDate)?.getTime()) === displayEnd?.getTime() && 
        prevRow.isExpanded === isExpanded &&
        prevRow.labels === labels;

      if (isMatch) {
        row = prevRow!;
      } else {
        row = {
          type: 'task',
          id: task.id,
          name: task.name,
          startDate: displayStart,
          endDate: displayEnd,
          color: task?.status?.color || '#6366f1',
          variant: 'parent',
          rootParentId: task.id,
          isLoading: false,
          isExpanded: isExpanded,
          labels: labels,
        };
      }

      rows.push(row);
      nextCache.set(task.id, row);

      if (isExpanded) {
        if (ganttDataMap[task.id]) {
          insertSubtaskRows(
            task.id, 
            ganttDataMap, 
            expandedNodes, 
            seenIds, 
            rows, 
            task.id, 
            stableLabelsMap, 
            rowCacheRef.current, 
            nextCache
          );
        }
      }
    }

    // Update the cache for the next render
    rowCacheRef.current = nextCache;
    return rows;
  }, [tasks, expandedNodes, ganttDataMap, stableLabelsMap, STABLE_TODAY]);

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
              loadingNodes={loadingNodes}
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
              activeProjectId={projectId}
              onUpdateTaskDuration={handleUpdateTaskDuration}
              onDeleteLabelEvent={handleDeleteLabelEvent}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

GanttTabContent.displayName = "GanttTabContent";

export default GanttTabContent;
