/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { memo, useMemo } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttProjectsTaskList from "../gantt/GanttProjectsTaskList";
import { GanttVisibleRow } from "@/components/shared/gantt/types";
import { useProjectStatusData } from "../../../../../hooks/projects/useProjectStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { Project } from "@/types/projects/Projects";

interface GanttTabContentProps {
  statusFilter: string;
  statuses: any[];
  ganttApiData: any;
  currentGanttApiData: any;
  ganttLoading: boolean;
  ganttFetching: boolean;
  ganttError: any;
  apiSort: { sortBy?: string; sortOrder?: string };
  sortBy: string;
  isGanttSidebarOpen: boolean;
  setIsGanttSidebarOpen: (open: boolean) => void;
  ganttScrollToToday: boolean;
  ganttViewMode: "daily" | "monthly";
  expandedProjectId: string | null;
  expandedProjects: Set<string>;
  onToggleProject: (projectId: string) => void;
  onUpdateTaskDuration: (params: any) => Promise<any>;
  onUpdateLabelEvent: (params: any) => Promise<any>;
  onDeleteLabelEvent: (params: any) => Promise<any>;
}

const GanttTabContent = memo(({
  statusFilter,
  statuses,
  ganttApiData,
  currentGanttApiData,
  ganttLoading,
  ganttFetching,
  ganttError,
  apiSort,
  sortBy,
  isGanttSidebarOpen,
  setIsGanttSidebarOpen,
  ganttScrollToToday,
  ganttViewMode,
  expandedProjectId,
  expandedProjects,
  onToggleProject,
  onUpdateTaskDuration,
  onUpdateLabelEvent,
  onDeleteLabelEvent,
}: GanttTabContentProps) => {
  // console.log("GanttTabContent (All Projects) Rendering")
  // ── Data: flat project list (hoisted from GanttProjectsTaskList) ─────────────
  const statusId = useMemo(
    () => (statusFilter !== "All" ? statuses?.find(s => s.name === statusFilter)?.id : "all"),
    [statusFilter, statuses]
  );

  const prioritySort =
    sortBy === "High" || sortBy === "Medium" || sortBy === "Low" ? sortBy : undefined;

  const { projects: rawProjects, hasMore, isFetching, isLoading, fetchNextPage, isFetchingNextPage } =
    useProjectStatusData({
      statusId: statusId as string,
      limit: 15,
      sortBy: apiSort.sortBy,
      sortOrder: apiSort.sortOrder,
    });

  const projects: Project[] = useMemo(() => {
    const result = [...rawProjects];
    if (prioritySort) {
      const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
      result.sort((a: Project, b: Project) => {
        const pA = a.priority?.toLowerCase() || "";
        const pB = b.priority?.toLowerCase() || "";
        if (prioritySort === "High") return (priorityOrder[pB] || 0) - (priorityOrder[pA] || 0);
        if (prioritySort === "Low") return (priorityOrder[pA] || 0) - (priorityOrder[pB] || 0);
        if (prioritySort === "Medium") {
          const medOrder: Record<string, number> = { medium: 3, high: 2, low: 1 };
          return (medOrder[pB] || 0) - (medOrder[pA] || 0);
        }
        return 0;
      });
    }
    return result;
  }, [rawProjects, prioritySort]);

  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore,
    isLoading: isFetching,
  });

  // ── Build visibleRows: single source of truth for sidebar + chart ─────────────
  // currentGanttApiData is undefined when expandedProjectId changes/refetches,
  // preventing stale data flicker.
  const isExpandedDataReady = !!expandedProjectId && !!currentGanttApiData && !ganttLoading;

  const visibleRows = useMemo((): GanttVisibleRow[] => {
    const rows: GanttVisibleRow[] = [];

    for (const project of projects) {
      const color = project?.status?.color || '#3b82f6';
      const isExpanded = project.id === expandedProjectId;

      const displayStart = (isExpanded && isExpandedDataReady)
        ? (ganttApiData?.project?.startDate || ganttApiData?.project?.startTime)
        : (project.startDate ?? null);
      const displayEnd = (isExpanded && isExpandedDataReady)
        ? (ganttApiData?.project?.endDate || ganttApiData?.project?.endTime)
        : (project.endDate ?? null);

      rows.push({
        type: 'project',
        id: project.id,
        name: project.name,
        startDate: displayStart,
        endDate: displayEnd,
        statusColor: color,
      });

      if (expandedProjects.has(project.id) && isExpanded) {
        if (ganttLoading || ganttFetching || !currentGanttApiData) {
          // ── Show spinner only for the currently targeted project ──
          rows.push({
            type: 'loading',
            id: `loading-${project.id}`,
            parentId: project.id,
          });
        } else if (isExpandedDataReady) {
          // ── Project Tasks ──────────────────────────────────────────────────
          const tasks: any[] = currentGanttApiData?.tasks || [];
          for (const task of tasks) {
            rows.push({
              type: 'task',
              id: task.taskId,
              name: task.name,
              startDate: task.startTime ?? null,
              endDate: task.endTime ?? null,
              color: task.color || '#6366f1',
              variant: 'child',
              parentId: project.id,
            });
          }

          const labels: any[] = currentGanttApiData?.labels || [];
          for (const label of labels) {
            for (const event of (label.events || [])) {
              rows.push({
                type: 'labelEvent',
                label,
                event,
                parentId: project.id,
              });
            }
          }
        }
      }
    }

    return rows;
  }, [
    projects,
    expandedProjects,
    expandedProjectId,
    isExpandedDataReady,
    currentGanttApiData,
    ganttLoading,
    ganttFetching,
    ganttApiData,
  ]);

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
              isGanttSidebarOpen ? "translate-x-0 w-[280px] xl:w-[340px]" : "-translate-x-full xl:translate-x-0 xl:w-0"
            }`}
          >
            <GanttProjectsTaskList
              projects={projects}
              expandedProjects={expandedProjects}
              onToggleProject={onToggleProject}
              isLoading={isLoading}
              isFetchingNextPage={isFetchingNextPage}
              hasMore={hasMore}
              observerRef={observerRef}
              ganttApiData={ganttApiData}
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

          {/* Chart */}
          <div className="flex-1 h-full overflow-hidden">
            <GanttView
              visibleRows={visibleRows}
              activeProjectId={expandedProjectId}
              scrollToToday={ganttScrollToToday}
              viewMode={ganttViewMode}
              onUpdateTaskDuration={onUpdateTaskDuration}
              onUpdateLabelEvent={onUpdateLabelEvent}
              onDeleteLabelEvent={onDeleteLabelEvent}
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
