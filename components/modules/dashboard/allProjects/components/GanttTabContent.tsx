/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

/**
 * GanttTabContent (Projects module)
 *
 * ARCHITECTURE
 * ─────────────────────────────────
 * • One project can be expanded at a time (controlled by parent via expandedProjectId).
 * • When expanded, ALL tasks (including subtasks) are returned in a single API
 *   call (currentGanttApiData). No per-task fetching is needed.
 * • visibleRows maps every task from currentGanttApiData.tasks directly to a
 *   chart row — no recursive expand/collapse logic required.
 */

import React, { memo, useMemo, useCallback, useRef, useEffect, useLayoutEffect } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttProjectsTaskList from "../gantt/GanttProjectsTaskList";
import { GanttVisibleRow, GanttLabelItem } from "@/components/shared/gantt/types";
import { useProjectStatusData } from "../../../../../hooks/projects/useProjectStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { normalizeToUtcTimestamp } from "@/components/shared/gantt/hooks/useGanttTimeline";
import { Project } from "@/types/projects/Projects";
import { useGetProjectByIdQuery } from "@/lib/api/projectsApi";
import {
  GANTT_ROW_STATUS_EVENT,
  GanttRowStatusDetail,
} from "@/components/shared/gantt/hooks/useGanttInteractions";

const EMPTY_LABELS: GanttLabelItem[] = [];

// ─── Label mapping helper ─────────────────────────────────────────────────────

function mapToGanttLabelItems(labels: any[]): GanttLabelItem[] {
  const items: GanttLabelItem[] = [];
  for (const lbl of labels) {
    if (lbl.events && Array.isArray(lbl.events)) {
      for (const ev of lbl.events) {
        items.push({
          id:         lbl.labelId || lbl.id,
          eventId:    ev.eventId  || ev.id,
          name:       lbl.name,
          color:      lbl.color,
          icon:       lbl.icon,
          activeFrom: normalizeToUtcTimestamp(ev.activeFrom || ev.startDate || ev.startTime) || 0,
        });
      }
    } else if (lbl.activeFrom || lbl.startDate || lbl.startTime) {
      items.push({
        id:         lbl.id     || lbl.labelId,
        eventId:    lbl.eventId || lbl.id,
        name:       lbl.name,
        color:      lbl.color,
        icon:       lbl.icon,
        activeFrom: normalizeToUtcTimestamp(lbl.activeFrom || lbl.startDate || lbl.startTime) || 0,
      });
    }
  }
  return items;
}

// ─── Main Component ───────────────────────────────────────────────────────────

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
  singleProjectId,
}: any) => {

  const rowCacheRef = useRef<Map<string, GanttVisibleRow>>(new Map());

  const stableTodayTs = useMemo(() => {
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
      // Using rAF to ensure the flag is reset after the browser has processed the sync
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

  // ─── Callback Stability ──────────────────────────────────────────────────
  // The parent (ProjectsGanttPage) recreates onUpdateTaskDuration whenever
  // expandedProjectId changes. We use a Ref to store the latest version and
  // provide a stable wrapper to the chart to prevent cascading re-renders.
  const updateRef = useRef(onUpdateTaskDuration);
  const deleteRef = useRef(onDeleteLabelEvent);

  useEffect(() => {
    updateRef.current = onUpdateTaskDuration;
    deleteRef.current = onDeleteLabelEvent;
  }, [onUpdateTaskDuration, onDeleteLabelEvent]);

  const handleUpdateTaskDuration = useCallback((params: any) => {
    return updateRef.current?.(params);
  }, []); // Perpetually stable

  const handleDeleteLabelEvent = useCallback((params: any) => {
    return deleteRef.current?.(params);
  }, []); // Perpetually stable

  // Dispatch loading status for the project bar spinner
  useEffect(() => {
    if (!expandedProjectId) return;
    const isQueryLoading = ganttLoading || ganttFetching;
    window.dispatchEvent(
      new CustomEvent(GANTT_ROW_STATUS_EVENT, {
        detail: { id: expandedProjectId, isUpdating: !!isQueryLoading } as GanttRowStatusDetail,
      })
    );
  }, [expandedProjectId, ganttLoading, ganttFetching]);

  // ─── Project list pagination ───────────────────────────────────────────────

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
      skip: !!singleProjectId, // Optimization: skip full list fetch
    });

  const { data: singleProjectData, isLoading: isSingleLoading } = useGetProjectByIdQuery(singleProjectId as string, {
    skip: !singleProjectId,
  });

  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore: singleProjectId ? false : hasMore,
    isLoading: isFetching || isSingleLoading,
  });

  // Ensure root project objects have stable identities if their data hasn't changed.
  const projectCacheRef = useRef<Map<string, Project>>(new Map());

  const projects: Project[] = useMemo(() => {
    // If we're in "Single Project Isolation" mode
    if (singleProjectId && singleProjectData) {
      return [singleProjectData];
    }
    
    // Otherwise fallback to standard paginated list
    const result = rawProjects.map(p => {
      const prev = projectCacheRef.current.get(p.id);
      // Basic shallow check + priority/status check
      const isMatch = prev && 
                     prev.name === p.name && 
                     prev.startDate === p.startDate && 
                     prev.endDate === p.endDate &&
                     prev.status?.id === p.status?.id &&
                     prev.priority === p.priority;
      
      const stabilized = isMatch ? prev! : p;
      projectCacheRef.current.set(p.id, stabilized);
      return stabilized;
    });

    if (sortBy === "High" || sortBy === "Medium" || sortBy === "Low") {
      const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
      result.sort((a: any, b: any) => {
        const pA = a.priority?.toLowerCase() || "";
        const pB = b.priority?.toLowerCase() || "";
        if (sortBy === "High") return (priorityOrder[pB] || 0) - (priorityOrder[pA] || 0);
        if (sortBy === "Low")  return (priorityOrder[pA] || 0) - (priorityOrder[pB] || 0);
        return 0;
      });
    }
    return result;
  }, [rawProjects, sortBy, singleProjectId, singleProjectData]);

  // ─── Labels ───────────────────────────────────────────────────────────────

  // Project-level labels (shown on the project bar)
  const expandedProjectLabels = useMemo(() => {
    if (!currentGanttApiData?.labels) return EMPTY_LABELS;
    return mapToGanttLabelItems(currentGanttApiData.labels);
  }, [currentGanttApiData?.labels]);

  // Per-task labels — derived directly from currentGanttApiData.tasks (no extra fetch)
  const stableLabelsMap = useMemo(() => {
    const map = new Map<string, GanttLabelItem[]>();
    if (!currentGanttApiData?.tasks) return map;
    for (const t of currentGanttApiData.tasks) {
      const tid       = t.taskId || t.id;
      const rawLabels = t.labels || [];
      if (rawLabels.length > 0) {
        map.set(tid, mapToGanttLabelItems(rawLabels));
      }
    }
    return map;
  }, [currentGanttApiData?.tasks]);

  // ─── visibleRows ──────────────────────────────────────────────────────────

  const visibleRows = useMemo((): GanttVisibleRow[] => {
    const rows: GanttVisibleRow[]         = [];
    const nextCache = new Map<string, GanttVisibleRow>();

    for (const project of projects) {
      const isExpanded   = project.id === expandedProjectId;
      const isDataReady  = isExpanded && !!currentGanttApiData && !ganttLoading
                           && currentGanttApiData.project?.id === project.id;

      // FIX: Only use API dates if this IS the expanded project we have data for.
      // Otherwise, we pollute all rows with the expanded project's dates.
      const apiProject    = isDataReady ? currentGanttApiData.project : null;
      const rawStart      = apiProject?.startDate
        || apiProject?.startTime
        || project.startDate || (project as any).startTime
        || stableTodayTs;
      const displayStart  = normalizeToUtcTimestamp(rawStart) || stableTodayTs;

      const displayEndRaw = apiProject?.endDate
        || apiProject?.endTime
        || project.endDate || (project as any).endTime;
      const displayEnd    = normalizeToUtcTimestamp(displayEndRaw);

      const labels = isExpanded ? expandedProjectLabels : EMPTY_LABELS;

      // ── Project row (cached) ──────────────────────────────────────────────
      const prevProjectRow = rowCacheRef.current.get(project.id);
      let pRow: GanttVisibleRow;

      if (
        prevProjectRow &&
        prevProjectRow.type === "project" &&
        prevProjectRow.name === project.name &&
        prevProjectRow.startDate === displayStart &&
        prevProjectRow.endDate === displayEnd &&
        prevProjectRow.isExpanded === isExpanded &&
        prevProjectRow.labels === labels
      ) {
        pRow = prevProjectRow;
      } else {
        pRow = {
          type:         "project",
          id:           project.id,
          name:         project.name,
          startDate:    displayStart,
          endDate:      displayEnd,
          statusColor:  project?.status?.color || "#3b82f6",
          rootParentId: project.id,
          isLoading:    false,
          isExpanded:   isExpanded,
          labels,
        };
      }

      rows.push(pRow);
      nextCache.set(project.id, pRow);

      // ── Flat task / subtask rows ──────────────────────────────────────────
      if (isExpanded && isDataReady) {
        const tasks: any[] = currentGanttApiData?.tasks || [];

        for (const task of tasks) {
          const taskId    = task.taskId || task.id;
          const taskStart = normalizeToUtcTimestamp(
            task.startTime || task.startDate
          );
          const taskEnd   = normalizeToUtcTimestamp(
            task.endTime || task.endDate
          );
          const taskLabels = stableLabelsMap.get(taskId) || EMPTY_LABELS;

          const prevRow = rowCacheRef.current.get(taskId);

          let tRow: GanttVisibleRow;

          if (task.isSubTask) {
            // ── Subtask row ─────────────────────────────────────────────────
            const isMatch =
              prevRow?.type === "subtask" &&
              prevRow.name      === task.name &&
              prevRow.startDate === taskStart &&
              prevRow.endDate   === taskEnd &&
              prevRow.labels    === taskLabels;

            tRow = isMatch ? prevRow! : {
              type:         "subtask",
              id:           taskId,
              name:         task.name,
              startDate:    taskStart,
              endDate:      taskEnd,
              color:        task.color || "#6366f1",
              parentId:     task.parentId || project.id,
              rootParentId: project.id,
              isLoading:    false,
              isExpanded:   false,
              labels:       taskLabels,
            };
          } else {
            // ── Direct child task row ────────────────────────────────────────
            const isMatch =
              prevRow?.type === "task" &&
              prevRow.name      === task.name &&
              prevRow.startDate === taskStart &&
              prevRow.endDate   === taskEnd &&
              prevRow.labels    === taskLabels;

            tRow = isMatch ? prevRow! : {
              type:         "task",
              id:           taskId,
              name:         task.name,
              startDate:    taskStart,
              endDate:      taskEnd,
              color:        task.color || "#6366f1",
              variant:      "child",
              parentId:     project.id,
              rootParentId: project.id,
              isLoading:    false,
              isExpanded:   false,
              labels:       taskLabels,
            };
          }

          rows.push(tRow);
          nextCache.set(taskId, tRow);
        }
      }
    }

    rowCacheRef.current = nextCache;
    return rows;
  }, [
    projects, expandedProjectId, currentGanttApiData, ganttLoading,
    expandedProjectLabels, stableLabelsMap, stableTodayTs,
  ]);

  return (
    <div className="flex-1 overflow-hidden min-h-0">
      <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
        <div className="shrink-0 border-b border-gray-100 flex items-center px-4 py-2 xl:hidden">
          <button
            onClick={() => setIsGanttSidebarOpen(!isGanttSidebarOpen)}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-all text-sm font-medium border border-gray-200"
          >
            {isGanttSidebarOpen ? <BsLayoutSidebarInset className="w-4 h-4" /> : <BsLayoutSidebar className="w-4 h-4" />}
            <span>{isGanttSidebarOpen ? "Hide List" : "Show List"}</span>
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
              hasMore={singleProjectId ? false : hasMore}
              observerRef={observerRef}
              ganttApiData={currentGanttApiData}
              ganttLoading={ganttLoading || isSingleLoading}
              ganttFetching={ganttFetching}
              expandedProjectId={expandedProjectId}
              ganttError={ganttError}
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
              activeProjectId={expandedProjectId}
              onUpdateTaskDuration={handleUpdateTaskDuration}
              onDeleteLabelEvent={handleDeleteLabelEvent}
              error={ganttError}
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
