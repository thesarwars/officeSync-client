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

import React, { memo, useState, useCallback, useMemo, useRef, useLayoutEffect } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttTaskList from "../gantt/GanttTaskList";
import { GanttLabelItem, GanttVisibleRow } from "@/components/shared/gantt/types";
import { useTaskStatusData } from "@/hooks/tasks/useTaskStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { normalizeToUtcTimestamp } from "@/components/shared/gantt/hooks/useGanttTimeline";
import {
  useUpdateTaskDurationInGanttMutation,
  useDeleteTaskLabelEventMutation,
  useGetTaskByIdQuery,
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
          activeFrom: normalizeToUtcTimestamp(ev.activeFrom || ev.startDate || ev.startTime) || 0
        });
      }
    } else if (lbl.activeFrom || lbl.startDate || lbl.startTime) {
      items.push({
        id: lbl.id || lbl.labelId,
        eventId: lbl.eventId || lbl.id,
        name: lbl.name,
        color: lbl.color,
        icon: lbl.icon,
        activeFrom: normalizeToUtcTimestamp(lbl.activeFrom || lbl.startDate || lbl.startTime) || 0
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
    const sStart = normalizeToUtcTimestamp(rawStart);
    
    const rawEnd = 
      rootTask?.endTime || rootTask?.endDate || 
      detailedData?.endTime || detailedData?.endDate || 
      sub.endTime || sub.endDate;
    const sEnd = normalizeToUtcTimestamp(rawEnd);

    const sLabels = stableLabelsMap.get(subId) || EMPTY_LABELS;

    const prevSubRow = rowCache.get(subId);
    let sRow: GanttVisibleRow;

    const isMatch = 
      prevSubRow &&
      prevSubRow.type === 'subtask' &&
      prevSubRow.name === sub.name &&
      prevSubRow.startDate === sStart &&
      prevSubRow.endDate === sEnd &&
      prevSubRow.labels === sLabels &&
      prevSubRow.isExpanded === expandedNodes.has(subId);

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
        isExpanded: expandedNodes.has(subId),
        labels: sLabels,
      };
    }

    rows.push(sRow);
    nextCache.set(subId, sRow);

    if (expandedNodes.has(subId)) {
      // Pass subId as rootParentId so nested subtasks route API calls to their direct parent
      insertSubtaskRows(subId, dataMap, expandedNodes, seenIds, rows, rootParentId, stableLabelsMap, rowCache, nextCache);
    }
  }
}

// ─── Main Component ──────────────────────────────────────────────────────────

const GanttTabContent = memo(({
  projectId,
  sortBy,
  sortOrder,
  priorityFilter,
  singleTaskId,
  initialExpandedTasks,
}: any) => {
  const [isGanttSidebarOpen, setIsGanttSidebarOpen] = useState(true);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(initialExpandedTasks || new Set());
  const [ganttDataMap, setGanttDataMap] = useState<Record<string, any>>({});
  const [loadingNodes, setLoadingNodes] = useState<Set<string>>(new Set());

  const loadingIdsRef = useRef<Set<string>>(new Set());
  const rowCacheRef = useRef<Map<string, GanttVisibleRow>>(new Map());
  const [prevProjectId, setPrevProjectId] = useState(projectId);
  const [prevInitialExpanded, setPrevInitialExpanded] = useState(initialExpandedTasks);

  const STABLE_TODAY_TS = useMemo(() => {
    const now = new Date();
    return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0);
  }, []);

  // ─── Vertical Scroll Synchronization ──────────────────────────────────────
  const sidebarScrollRef = useRef<HTMLDivElement>(null);
  const chartScrollRef   = useRef<HTMLDivElement>(null);
  const isSyncingRef     = useRef(false);

  useLayoutEffect(() => {
    const sidebar = sidebarScrollRef.current;
    const chart   = chartScrollRef.current;
    if (!sidebar || !chart) return;

    const syncSidebar = () => {
      if (isSyncingRef.current) return;
      isSyncingRef.current = true;
      chart.scrollTop = sidebar.scrollTop;
      requestAnimationFrame(() => { isSyncingRef.current = false; });
    };

    const syncChart = () => {
      if (isSyncingRef.current) return;
      isSyncingRef.current = true;
      sidebar.scrollTop = chart.scrollTop;
      requestAnimationFrame(() => { isSyncingRef.current = false; });
    };

    sidebar.addEventListener("scroll", syncSidebar, { passive: true });
    chart.addEventListener("scroll", syncChart, { passive: true });

    return () => {
      sidebar.removeEventListener("scroll", syncSidebar);
      chart.removeEventListener("scroll", syncChart);
    };
  }, []);

  if (projectId !== prevProjectId) {
    setPrevProjectId(projectId);
    setExpandedNodes(new Set());
    setGanttDataMap({});
    setLoadingNodes(new Set());
  }

  if (initialExpandedTasks !== prevInitialExpanded) {
    setPrevInitialExpanded(initialExpandedTasks);
    if (initialExpandedTasks) {
      setExpandedNodes(initialExpandedTasks);
    }
  }

  const handleDataReceived = useCallback((taskId: string, data: any, isLoading: boolean, error: any) => {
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
      
      window.dispatchEvent(
        new CustomEvent(GANTT_ROW_STATUS_EVENT, {
          detail: { id: taskId, isUpdating: isLoading } as GanttRowStatusDetail,
        })
      );
    }
    if (isLoading) return;

    setGanttDataMap(prev => {
      const current = prev[taskId];
      if (current?.data === data && current?.error === error) return prev;
      return {
        ...prev,
        [taskId]: {
          data,
          error,
          tasks:  data?.tasks  || [],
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

  const { tasks, hasMore, isFetching, isLoading, fetchNextPage, isFetchingNextPage } =
    useTaskStatusData({
      statusId: "all",
      projectId,
      limit: 15,
      sortBy,
      sortOrder,
      priority: priorityFilter,
      parentOnly: true,
      skip: !!singleTaskId, // Skip full list fetch if we have a specific task
    });

  const { data: singleTaskData, isLoading: isSingleLoading } = useGetTaskByIdQuery(singleTaskId as string, {
    skip: !singleTaskId,
  });

  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore: singleTaskId ? false : hasMore,
    isLoading: isFetching || isLoading || isSingleLoading,
  });

  const [updateTaskDuration] = useUpdateTaskDurationInGanttMutation();
  const [deleteLabelEvent] = useDeleteTaskLabelEventMutation();

  const handleUpdateTaskDuration = useCallback(async (params: any) => {
    try {
      const result = await updateTaskDuration(params).unwrap();
      // On success, manually update the ganttDataMap for this task ID.
      // 1. Force taskId to string for matching keys in the Record<string, any>
      const taskIdStr = String(params.taskId);
      // 2. Extracts task from API response (handling both result and result.data)
      const updatedTask = result?.data?.task || result?.task || result?.data || result;
      
      // console.log("[GanttUpdate] Post-success sync for", taskIdStr, !!updatedTask);

      if (updatedTask && taskIdStr) {
        setGanttDataMap(prev => {
          const current = prev[taskIdStr];
          return {
            ...prev,
            [taskIdStr]: {
              ...(current || { tasks: [], labels: [] }),
              data: {
                ...(current?.data || {}),
                task: updatedTask,
              },
            }
          };
        });
      }
      return result;
    } catch (error) {
      console.error("[GanttUpdate] Mutation failed", error);
      throw error;
    }
  }, [updateTaskDuration]);

  const handleDeleteLabelEvent = useCallback((params: any) => {
    return deleteLabelEvent(params).unwrap();
  }, [deleteLabelEvent]);

  const stableLabelsMap = useMemo(() => {
    const map = new Map<string, GanttLabelItem[]>();
    for (const [id, nodeData] of Object.entries(ganttDataMap)) {
      if (nodeData?.labels) {
        map.set(id, nodeData.labels);
      }
    }
    return map;
  }, [ganttDataMap]);

  const visibleRows = useMemo((): GanttVisibleRow[] => {
    const rows: GanttVisibleRow[] = [];
    const seenIds = new Set<string>();
    const nextCache = new Map<string, GanttVisibleRow>();

    const rootTasks = (singleTaskId && singleTaskData) ? [singleTaskData] : tasks;

    for (const task of rootTasks) {
      const isExpanded = expandedNodes.has(task.id);
      const nodeInfo = ganttDataMap[task.id];
      const detailedData = nodeInfo?.data;
      const rootTask = detailedData?.task;

      const rawStart = 
        rootTask?.startTime || rootTask?.startDate || 
        detailedData?.startTime || detailedData?.startDate || 
        task.startDate || (task as any).startTime || 
        STABLE_TODAY_TS;
      const displayStart = normalizeToUtcTimestamp(rawStart) || STABLE_TODAY_TS;
      
      const displayEndRaw = 
        rootTask?.endTime || rootTask?.endDate || 
        detailedData?.endTime || detailedData?.endDate || 
        task.endDate || (task as any).endTime;
      const displayEnd = normalizeToUtcTimestamp(displayEndRaw);

      const labels = isExpanded ? (stableLabelsMap.get(task.id) || EMPTY_LABELS) : EMPTY_LABELS;

      const prevRow = rowCacheRef.current.get(task.id);
      let row: GanttVisibleRow;

      const isMatch = 
        prevRow && 
        prevRow.type === 'task' &&
        prevRow.name === task.name && 
        prevRow.startDate === displayStart && 
        prevRow.endDate === displayEnd && 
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
          insertSubtaskRows(task.id, ganttDataMap, expandedNodes, seenIds, rows, task.id, stableLabelsMap, rowCacheRef.current, nextCache);
        }
      }
    }
    rowCacheRef.current = nextCache;
    return rows;
  }, [tasks, singleTaskId, singleTaskData, expandedNodes, ganttDataMap, stableLabelsMap, STABLE_TODAY_TS]);

  return (
    <div className="flex-1 overflow-hidden min-h-0">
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
              tasks={(singleTaskId && singleTaskData) ? [singleTaskData] : tasks}
              onToggleNode={onToggleNode}
              expandedNodes={expandedNodes}
              ganttDataMap={ganttDataMap}
              loadingNodes={loadingNodes}
              isLoading={isLoading || isSingleLoading}
              isFetchingNextPage={isFetchingNextPage}
              hasMore={singleTaskId ? false : hasMore}
              observerRef={observerRef}
              scrollRef={sidebarScrollRef}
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
              externalScrollRef={chartScrollRef}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

GanttTabContent.displayName = "GanttTabContent";

export default GanttTabContent;
