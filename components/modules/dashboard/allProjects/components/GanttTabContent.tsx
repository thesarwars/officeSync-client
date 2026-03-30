/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

/**
 * GanttTabContent (Projects module)
 * 
 * ARCHITECTURE (Recursive & Optimized)
 * ─────────────────────────────────────
 * • Project expansion: Handled by props (singular project view).
 * • Subtask expansion: Handled by local `expandedNodes` Set.
 * • Dynamic Queries: Subscriber pattern for each expanded subtask node.
 */

import React, { memo, useMemo, useState, useCallback, useRef, useEffect } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttProjectsTaskList from "../gantt/GanttProjectsTaskList";
import TaskGanttQuerySubscriber from "@/components/shared/gantt/components/TaskGanttQuerySubscriber";
import { GanttVisibleRow, GanttLabelItem } from "@/components/shared/gantt/types";
import { useProjectStatusData } from "../../../../../hooks/projects/useProjectStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { normalizeDate } from "@/components/shared/gantt/hooks/useGanttTimeline";
import { Project } from "@/types/projects/Projects";
import {
  GANTT_ROW_STATUS_EVENT,
  GanttRowStatusDetail,
} from "@/components/shared/gantt/hooks/useGanttInteractions";

const EMPTY_LABELS: GanttLabelItem[] = [];

// ─── Helper: recursive subtask row builder ───────────────────────────────────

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

    const prevSubRow = rowCache.get(subId);
    let sRow: GanttVisibleRow;

    const isMatch = 
      prevSubRow && 
      prevSubRow.type === 'subtask' &&
      prevSubRow.name === sub.name && 
      (prevSubRow.startDate instanceof Date ? prevSubRow.startDate.getTime() : normalizeDate(prevSubRow.startDate)?.getTime()) === sStart?.getTime() && 
      (prevSubRow.endDate instanceof Date ? prevSubRow.endDate.getTime() : normalizeDate(prevSubRow.endDate)?.getTime()) === sEnd?.getTime() &&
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
  statusFilter,
  statuses,
  currentGanttApiData,
  ganttLoading,
  ganttFetching,
  ganttError,
  apiSort,
  sortBy,
  isGanttSidebarOpen,
  setIsGanttSidebarOpen,
  expandedProjectId,
  expandedProjects,
  onToggleProject,
  onUpdateTaskDuration,
  onDeleteLabelEvent,
}: any) => {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [ganttDataMap, setGanttDataMap] = useState<Record<string, any>>({});
  // loadingNodes: Used by the SIDEBAR to show spinners.
  // Not used by visibleRows (Gantt Chart), so it won't cause render storms.
  const [loadingNodes, setLoadingNodes] = useState<Set<string>>(new Set());
  
  // FIX: track loading state in a ref — changes go through GANTT_ROW_STATUS_EVENT
  // (DOM-only), not React state. This eliminates 2 of the 3 re-render cascades.
  const loadingIdsRef = useRef<Set<string>>(new Set());
  const rowCacheRef = useRef<Map<string, GanttVisibleRow>>(new Map());
  const [prevProjectId, setPrevProjectId] = useState(expandedProjectId);

  // Stable "Today" for fallbacks to avoid 1970 jumps
  const STABLE_TODAY = useMemo(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
  }, []);

  // Reset state during render when project changes to avoid cascading renders
  if (expandedProjectId !== prevProjectId) {
    setPrevProjectId(expandedProjectId);
    setExpandedNodes(new Set());
    setGanttDataMap({});
    setLoadingNodes(new Set());
  }

  const handleUpdateTaskDuration = useCallback((params: any) => {
    return onUpdateTaskDuration(params);
  }, [onUpdateTaskDuration]);

  const handleDeleteLabelEvent = useCallback((params: any) => {
    return onDeleteLabelEvent(params);
  }, [onDeleteLabelEvent]);

  // Stable callback for subtask data
  const handleDataReceived = useCallback((taskId: string, data: any, isLoading: boolean, error: any) => {
    // ── Loading state → DOM event (no React re-render) ───────────────────────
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
    // ── Data state → React state (only when real data arrives) ───────────────
    if (isLoading) return;
    setGanttDataMap(prev => {
      const current = prev[taskId];
      if (current?.data === data && current?.error === error) return prev;
      return {
        ...prev,
        [taskId]: { 
          data, 
          error, 
          tasks: data?.tasks || [], 
          // Labels for the root project are at the top of the transformed response
          labels: mapToGanttLabelItems(data?.labels || []) 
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

  // ── Dispatch loading indicator for the expanded PROJECT row via DOM event ────
  // ganttLoading/ganttFetching come from RTK Query (not subscriber pattern).
  // Watching them with useEffect + GANTT_ROW_STATUS_EVENT means zero re-renders
  // in GanttView/GanttChartBody when the project API query loads.
  useEffect(() => {
    if (!expandedProjectId) return;
    const isQueryLoading = ganttLoading || ganttFetching;
    window.dispatchEvent(
      new CustomEvent(GANTT_ROW_STATUS_EVENT, {
        detail: { id: expandedProjectId, isUpdating: !!isQueryLoading } as GanttRowStatusDetail,
      })
    );
  }, [expandedProjectId, ganttLoading, ganttFetching]);

  // Project Infinite Scroll
  const statusId = useMemo(
    () => (statusFilter !== "All" ? statuses?.find((s: any) => s.name === statusFilter)?.id : "all"),
    [statusFilter, statuses]
  );

  const { projects: rawProjects, hasMore, isFetching, isLoading, fetchNextPage, isFetchingNextPage } =
    useProjectStatusData({
      statusId: statusId as string,
      limit: 15,
      sortBy: apiSort.sortBy,
      sortOrder: apiSort.sortOrder,
    });

  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore,
    isLoading: isFetching,
  });

  const projects: Project[] = useMemo(() => {
    const result = [...rawProjects];
    if (sortBy === "High" || sortBy === "Medium" || sortBy === "Low") {
      const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
      result.sort((a: any, b: any) => {
        const pA = a.priority?.toLowerCase() || "";
        const pB = b.priority?.toLowerCase() || "";
        if (sortBy === "High") return (priorityOrder[pB] || 0) - (priorityOrder[pA] || 0);
        if (sortBy === "Low") return (priorityOrder[pA] || 0) - (priorityOrder[pB] || 0);
        return 0;
      });
    }
    return result;
  }, [rawProjects, sortBy]);

  const expandedProjectLabels = useMemo(
    () => mapToGanttLabelItems(currentGanttApiData?.labels || []),
    [currentGanttApiData]
  );

  const labelCacheRef = useRef<Map<string, GanttLabelItem[]>>(new Map());

  const stableLabelsMap = useMemo(() => {
    const map = new Map<string, GanttLabelItem[]>();
    
    // 1. Subtask detailed data (from TaskGanttQuerySubscriber)
    for (const [id, nodeData] of Object.entries(ganttDataMap)) {
      if (nodeData?.labels) {
        map.set(id, nodeData.labels);
        labelCacheRef.current.set(id, nodeData.labels);
      }
    }
    
    // 2. Project-level tasks data
    if (currentGanttApiData?.tasks) {
      for (const t of currentGanttApiData.tasks) {
        const tid = t.taskId || t.id;
        if (!map.has(tid)) {
          // Check if we already have a stable array for these specific labels
          const rawLabels = t.labels || [];
          const cacheKey = `${tid}-${JSON.stringify(rawLabels)}`; // Simple key for content stability
          
          let stableLabels = labelCacheRef.current.get(cacheKey);
          if (!stableLabels) {
            stableLabels = mapToGanttLabelItems(rawLabels);
            labelCacheRef.current.set(cacheKey, stableLabels);
          }
          map.set(tid, stableLabels);
        }
      }
    }
    return map;
  }, [ganttDataMap, currentGanttApiData]);

  // ── visibleRows logic ──────────────────────────────────────────────────────
  // const renderCountRef = useRef(0);
  const visibleRows = useMemo((): GanttVisibleRow[] => {
    // renderCountRef.current++;
    // if (process.env.NODE_ENV === 'development') {
    //   console.log(`[GanttPerformance] Calculating visibleRows (Projects). Iteration: ${renderCountRef.current}`);
    // }
    
    const rows: GanttVisibleRow[] = [];
    const seenIds = new Set<string>();
    const nextCache = new Map<string, GanttVisibleRow>();

    for (const project of projects) {
      const isExpanded = project.id === expandedProjectId;
      const isDataReady = isExpanded && !!currentGanttApiData && !ganttLoading;

      const nodeInfo = ganttDataMap[project.id];
      const detailedData = nodeInfo?.data;
      const rootProject = detailedData?.project;

      const rawStart = 
        rootProject?.startDate || rootProject?.startTime ||
        detailedData?.startTime || detailedData?.startDate || 
        project.startDate || (project as any).startTime || 
        STABLE_TODAY;
      const displayStart = normalizeDate(rawStart) || STABLE_TODAY;
      
      const displayEndRaw = 
        rootProject?.endDate || rootProject?.endTime ||
        detailedData?.endTime || detailedData?.endDate || 
        project.endDate || (project as any).endTime;
      
      const displayEnd = normalizeDate(displayEndRaw);

      // ── Identity Preservation (Project Row) ─────────────────────────────
      const prevProjectRow = rowCacheRef.current.get(project.id);
      let pRow: GanttVisibleRow;

      if (
        prevProjectRow && 
        prevProjectRow.type === 'project' && 
        prevProjectRow.name === project.name &&
        (prevProjectRow.startDate instanceof Date ? prevProjectRow.startDate.getTime() : normalizeDate(prevProjectRow.startDate)?.getTime()) === displayStart.getTime() && 
        (prevProjectRow.endDate instanceof Date ? prevProjectRow.endDate.getTime() : normalizeDate(prevProjectRow.endDate)?.getTime()) === displayEnd?.getTime() && 
        prevProjectRow.isExpanded === isExpanded &&
        prevProjectRow.labels === (isExpanded ? expandedProjectLabels : EMPTY_LABELS)
      ) {
        pRow = prevProjectRow;
      } else {
        pRow = {
          type: 'project',
          id: project.id,
          name: project.name,
          startDate: displayStart,
          endDate: displayEnd,
          statusColor: project?.status?.color || '#3b82f6',
          rootParentId: project.id,
          isLoading: false,
          isExpanded: isExpanded,
          labels: isExpanded ? expandedProjectLabels : EMPTY_LABELS,
        };
      }
      
      rows.push(pRow);
      nextCache.set(project.id, pRow);

      if (expandedProjects.has(project.id) && isExpanded && isDataReady) {
        const tasks: any[] = currentGanttApiData?.tasks || [];
        for (const task of tasks) {
          const taskId = task.taskId || task.id;
          const isTaskExpanded = expandedNodes.has(taskId);
          const taskLabels = isTaskExpanded ? (stableLabelsMap.get(taskId) || EMPTY_LABELS) : EMPTY_LABELS;

          // ── Identity Preservation (Task Row) ───────────────────────────────
          const prevTaskRow = rowCacheRef.current.get(taskId);
          let tRow: GanttVisibleRow;

          const taskNodeInfo = ganttDataMap[taskId];
          const taskDetailedData = taskNodeInfo?.data;
          const taskRoot = taskDetailedData?.task;

          const rawTaskStart = 
            taskRoot?.startTime || taskRoot?.startDate || 
            taskDetailedData?.startTime || taskDetailedData?.startDate || 
            task.startTime || task.startDate || 
            STABLE_TODAY;
          const displayTaskStart = normalizeDate(rawTaskStart) || STABLE_TODAY;

          const rawTaskEnd = 
            taskRoot?.endTime || taskRoot?.endDate || 
            taskDetailedData?.endTime || taskDetailedData?.endDate || 
            task.endTime || task.endDate;
          const displayTaskEnd = normalizeDate(rawTaskEnd);

          if (
            prevTaskRow && 
            prevTaskRow.type === 'task' && 
            prevTaskRow.name === task.name &&
            (prevTaskRow.startDate instanceof Date ? prevTaskRow.startDate.getTime() : normalizeDate(prevTaskRow.startDate)?.getTime()) === displayTaskStart.getTime() && 
            (prevTaskRow.endDate instanceof Date ? prevTaskRow.endDate.getTime() : normalizeDate(prevTaskRow.endDate)?.getTime()) === displayTaskEnd?.getTime() && 
            (prevTaskRow as any).isExpanded === isTaskExpanded &&
            prevTaskRow.labels === taskLabels
          ) {
            tRow = prevTaskRow;
          } else {
            tRow = {
              type: 'task',
              id: taskId,
              name: task.name,
              startDate: displayTaskStart,
              endDate: displayTaskEnd,
              color: task.color || '#6366f1',
              variant: 'child',
              parentId: project.id,
              rootParentId: project.id,
              isExpanded: isTaskExpanded,
              labels: taskLabels,
            };
          }

          rows.push(tRow);
          nextCache.set(taskId, tRow);

          if (isTaskExpanded) {
            if (ganttDataMap[taskId]) {
              insertSubtaskRows(taskId, ganttDataMap, expandedNodes, seenIds, rows, taskId, stableLabelsMap, rowCacheRef.current, nextCache);
            }
          }
        }
      }
    }
    // Update cache
    rowCacheRef.current = nextCache;
    return rows;
  }, [projects, expandedProjectId, currentGanttApiData, ganttLoading, expandedProjects, expandedNodes, ganttDataMap, expandedProjectLabels, stableLabelsMap, STABLE_TODAY]);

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
              isGanttSidebarOpen ? "translate-x-0 w-[280px] xl:w-[340px]" : "-translate-x-full xl:translate-x-0 xl:w-0"
            }`}
          >
            <GanttProjectsTaskList
              projects={projects}
              expandedProjects={expandedProjects}
              onToggleProject={onToggleProject}
              isLoading={isLoading}
              isFetching={isFetching}
              isFetchingNextPage={isFetchingNextPage}
              hasMore={hasMore}
              observerRef={observerRef}
              ganttApiData={currentGanttApiData}
              ganttLoading={ganttLoading}
              ganttFetching={ganttFetching}
              expandedProjectId={expandedProjectId}
              ganttError={ganttError}
              expandedNodes={expandedNodes}
              onToggleNode={onToggleNode}
              ganttDataMap={ganttDataMap}
              loadingNodes={loadingNodes}
            />
          </div>

          <div className="flex-1 h-full overflow-hidden">
            <GanttView
              visibleRows={visibleRows}
              activeProjectId={expandedProjectId}
              onUpdateTaskDuration={handleUpdateTaskDuration}
              onDeleteLabelEvent={handleDeleteLabelEvent}
              error={ganttError}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

GanttTabContent.displayName = "GanttTabContent";

export default GanttTabContent;
