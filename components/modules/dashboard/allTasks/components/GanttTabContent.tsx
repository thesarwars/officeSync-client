/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { memo, useMemo, useState, useCallback, useRef, useEffect } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttTaskList from "../gantt/GanttTaskList";
import { GanttVisibleRow } from "@/components/shared/gantt/types";
import { useTaskStatusData } from "@/hooks/tasks/useTaskStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import {
  useGetTaskGanttChartDataQuery,
  useUpdateTaskDurationInGanttMutation,
  useUpdateTaskLabelEventMutation,
  useDeleteTaskLabelEventMutation,
} from "@/lib/api/tasksApi";

interface GanttTabContentProps {
  projectId?: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
  ganttScrollToToday: boolean;
  ganttViewMode: "daily" | "monthly";
}

const GanttTabContent = memo(({
  projectId,
  sortBy,
  sortOrder,
  priorityFilter,
  ganttScrollToToday,
  ganttViewMode,
}: GanttTabContentProps) => {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isGanttSidebarOpen, setIsGanttSidebarOpen] = useState(true);

  // ── Data: flat task list (hoisted from GanttTaskList) ────────────────────────
  const { tasks, hasMore, isFetching, isLoading, fetchNextPage, isFetchingNextPage } =
    useTaskStatusData({
      statusId: "all",
      projectId,
      limit: 15,
      sortBy,
      sortOrder,
      priority: priorityFilter,
    });

  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore,
    isLoading: isFetching || isLoading,
  });

  const onTaskSelect = useCallback((taskId: string) => {
    setSelectedTaskId(prev => (prev === taskId ? null : taskId));
  }, []);

  // Keep selectedTaskId in a ref so mutation callbacks don't need it in their deps.
  // This prevents handleUpdateTaskDuration/LabelEvent from recreating on every select,
  // which would cause GanttView to re-render even when visibleRows is the same.
  const selectedTaskIdRef = useRef(selectedTaskId);
  useEffect(() => { selectedTaskIdRef.current = selectedTaskId; }, [selectedTaskId]);

  // ── Gantt API for selected/expanded task ─────────────────────────────────────
  const {
    data: ganttApiData,
    isLoading: ganttLoading,
    isFetching: ganttFetching,
    error: ganttError,
  } = useGetTaskGanttChartDataQuery(selectedTaskId as string, {
    skip: !selectedTaskId,
  });

  const [updateTaskDuration] = useUpdateTaskDurationInGanttMutation();
  const [updateLabelEvent] = useUpdateTaskLabelEventMutation();
  const [deleteLabelEvent] = useDeleteTaskLabelEventMutation();

  const handleUpdateTaskDuration = useCallback(
    (params: any) => {
      if (!selectedTaskIdRef.current) return Promise.reject("No task selected");
      return updateTaskDuration({ ...params, id: selectedTaskIdRef.current });
    },
    [updateTaskDuration] // selectedTaskId removed — accessed via ref
  );

  const handleUpdateLabelEvent = useCallback(
    (params: any) => {
      if (!selectedTaskIdRef.current) return Promise.reject("No task selected");
      return updateLabelEvent({ ...params, id: selectedTaskIdRef.current });
    },
    [updateLabelEvent] // selectedTaskId removed — accessed via ref
  );

  const handleDeleteLabelEvent = useCallback(
    async (params: any) => {
      await deleteLabelEvent({ ...params }).unwrap();
    },
    [deleteLabelEvent]
  );

  // ── Build visibleRows: single source of truth for sidebar + chart ─────────────
  // RTK Query caches results per arg: when selectedTaskId matches the last fetched ID,
  // ganttApiData is guaranteed to be for that task. No need to match IDs manually.
  const isExpandedDataReady = !!selectedTaskId && !!ganttApiData;

  const visibleRows = useMemo((): GanttVisibleRow[] => {
    const rows: GanttVisibleRow[] = [];

    for (const task of tasks) {
      const color = task?.status?.color || '#6366f1';

      // 1. If this task is expanded/selected, find its detailed record in ganttApiData.
      // We check BOTH the 'tasks' array (which handles optimistic updates) AND the 'project' root.
      const isSelected = task.id === selectedTaskId;
      const detailedTask = isExpandedDataReady
        ? ganttApiData.tasks?.find((t: any) => t.taskId === task.id)
        : null;

      const displayStart = detailedTask?.startTime
        ?? (isSelected && isExpandedDataReady ? (ganttApiData?.project?.startTime || ganttApiData?.project?.startDate) : null)
        ?? (task.startDate ?? null);

      const displayEnd = detailedTask?.endTime
        ?? (isSelected && isExpandedDataReady ? (ganttApiData?.project?.endTime || ganttApiData?.project?.endDate) : null)
        ?? (task.endDate ?? null);

      // Top-level task row (parent variant)
      rows.push({
        type: 'task',
        id: task.id,
        name: task.name,
        startDate: displayStart,
        endDate: displayEnd,
        color,
        variant: 'parent',
      });

      // Expanded: inject subtask rows + label events
      if (task.id === selectedTaskId && isExpandedDataReady) {
        const subtasks: any[] = ganttApiData?.tasks || [];
        for (const sub of subtasks) {
          rows.push({
            type: 'subtask',
            id: sub.taskId,
            name: sub.name,
            startDate: sub.startTime ?? null,
            endDate: sub.endTime ?? null,
            color: sub.color || '#6366f1',
            parentId: task.id,
          });
        }

        const labels: any[] = ganttApiData?.labels || [];
        for (const label of labels) {
          for (const event of (label.events || [])) {
            rows.push({
              type: 'labelEvent',
              label,
              event,
              parentId: task.id,
            });
          }
        }
      }
    }

    return rows;
  }, [tasks, selectedTaskId, isExpandedDataReady, ganttApiData]);

  return (
    <div className="flex-1 overflow-hidden min-h-0">
      <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
        {/* Mobile sidebar toggle */}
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
          {/* Sidebar */}
          <div
            className={`absolute xl:relative z-20 bg-white shadow-xl xl:shadow-none transition-all duration-300 ease-in-out border-r border-gray-200 h-full overflow-hidden ${
              isGanttSidebarOpen ? "translate-x-0 w-[240px] xl:w-[280px]" : "-translate-x-full xl:translate-x-0 xl:w-0"
            }`}
          >
            <GanttTaskList
              tasks={tasks}
              selectedTaskId={selectedTaskId}
              onTaskSelect={onTaskSelect}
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

          {/* Chart */}
          <div className="flex-1 h-full overflow-hidden">
            <GanttView
              visibleRows={visibleRows}
              activeProjectId={selectedTaskId}
              scrollToToday={ganttScrollToToday}
              viewMode={ganttViewMode}
              onUpdateTaskDuration={handleUpdateTaskDuration}
              onUpdateLabelEvent={handleUpdateLabelEvent}
              onDeleteLabelEvent={handleDeleteLabelEvent}
              isLoading={ganttLoading || (ganttFetching && !isExpandedDataReady)}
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
