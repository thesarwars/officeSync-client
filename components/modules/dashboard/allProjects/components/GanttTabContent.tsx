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

import React, { memo, useMemo, useState, useCallback, useRef, useEffect } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttProjectsTaskList from "../gantt/GanttProjectsTaskList";
import { GanttVisibleRow, GanttLabelItem } from "@/components/shared/gantt/types";
import { useProjectStatusData } from "../../../../../hooks/projects/useProjectStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { normalizeToUtcTimestamp } from "@/components/shared/gantt/hooks/useGanttTimeline";
import { Project } from "@/types/projects/Projects";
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
}: any) => {

  const rowCacheRef = useRef<Map<string, GanttVisibleRow>>(new Map());
  const [prevProjectId, setPrevProjectId] = useState(expandedProjectId);

  const STABLE_TODAY_TS = useMemo(() => {
    const now = new Date();
    return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0);
  }, []);

  // Clear row cache when the selected project changes
  if (expandedProjectId !== prevProjectId) {
    setPrevProjectId(expandedProjectId);
    rowCacheRef.current = new Map();
  }

  const handleUpdateTaskDuration = useCallback((params: any) => {
    return onUpdateTaskDuration(params);
  }, [onUpdateTaskDuration]);

  const handleDeleteLabelEvent = useCallback((params: any) => {
    return onDeleteLabelEvent(params);
  }, [onDeleteLabelEvent]);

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
        if (sortBy === "Low")  return (priorityOrder[pA] || 0) - (priorityOrder[pB] || 0);
        return 0;
      });
    }
    return result;
  }, [rawProjects, sortBy]);

  // ─── Labels ───────────────────────────────────────────────────────────────

  // Project-level labels (shown on the project bar)
  const expandedProjectLabels = useMemo(
    () => mapToGanttLabelItems(currentGanttApiData?.labels || []),
    [currentGanttApiData]
  );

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
  }, [currentGanttApiData]);

  // ─── visibleRows ──────────────────────────────────────────────────────────
  //
  // One project row + flat task rows for the expanded project.
  // ALL tasks (including subtasks) come from currentGanttApiData.tasks — no
  // recursive fetching needed. isSubTask determines the row type.

  const visibleRows = useMemo((): GanttVisibleRow[] => {
    const rows: GanttVisibleRow[]         = [];
    const nextCache = new Map<string, GanttVisibleRow>();

    for (const project of projects) {
      const isExpanded   = project.id === expandedProjectId;
      const isDataReady  = isExpanded && !!currentGanttApiData && !ganttLoading
                           && currentGanttApiData.project?.id === project.id;

      const rawStart = currentGanttApiData?.project?.startDate
        || currentGanttApiData?.project?.startTime
        || project.startDate || (project as any).startTime
        || STABLE_TODAY_TS;
      const displayStart  = normalizeToUtcTimestamp(rawStart) || STABLE_TODAY_TS;

      const displayEndRaw = currentGanttApiData?.project?.endDate
        || currentGanttApiData?.project?.endTime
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
              // parentId = direct parent task (for API routing)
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
    expandedProjectLabels, stableLabelsMap, STABLE_TODAY_TS,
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
              hasMore={hasMore}
              observerRef={observerRef}
              ganttApiData={currentGanttApiData}
              ganttLoading={ganttLoading}
              ganttFetching={ganttFetching}
              expandedProjectId={expandedProjectId}
              ganttError={ganttError}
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
            />
          </div>
        </div>
      </div>
    </div>
  );
});

GanttTabContent.displayName = "GanttTabContent";

export default GanttTabContent;
