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

import { memo, useMemo, useState, useCallback } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttProjectsTaskList from "../gantt/GanttProjectsTaskList";
import TaskGanttQuerySubscriber from "@/components/shared/gantt/components/TaskGanttQuerySubscriber";
import { GanttVisibleRow, GanttLabelItem } from "@/components/shared/gantt/types";
import { useProjectStatusData } from "../../../../../hooks/projects/useProjectStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { Project } from "@/types/projects/Projects";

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
  const [prevProjectId, setPrevProjectId] = useState(expandedProjectId);

  // Reset nested expansion during render when the project changes 
  // to avoid cascading renders (React recommended pattern)
  if (expandedProjectId !== prevProjectId) {
    setPrevProjectId(expandedProjectId);
    setExpandedNodes(new Set());
    setGanttDataMap({});
  }

  // Stable callback for subtask data
  const handleDataReceived = useCallback((taskId: string, data: any, isLoading: boolean, error: any) => {
    setGanttDataMap(prev => {
      const current = prev[taskId];
      // Only update if state actually changed to avoid unnecessary re-renders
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

  // ── visibleRows logic ──────────────────────────────────────────────────────

  const visibleRows = useMemo((): GanttVisibleRow[] => {
    const rows: GanttVisibleRow[] = [];
    const seenIds = new Set<string>();

    for (const project of projects) {
      const isExpanded = project.id === expandedProjectId;
      const isDataReady = isExpanded && !!currentGanttApiData && !ganttLoading;

      const nodeInfo = ganttDataMap[project.id];
      const detailedData = nodeInfo?.data;
      const displayStart = 
        detailedData?.startTime || detailedData?.startDate || 
        project.startDate || (project as any).startTime || 
        new Date();
      
      const displayEnd = 
        detailedData?.endTime || detailedData?.endDate || 
        project.endDate || (project as any).endTime || 
        null;

      rows.push({
        type: 'project',
        id: project.id,
        name: project.name,
        startDate: displayStart,
        endDate: displayEnd,
        statusColor: project?.status?.color || '#3b82f6',
        rootParentId: project.id,
        isLoading: isExpanded && (ganttLoading || ganttFetching),
        isExpanded: isExpanded,
        labels: isExpanded ? mapToGanttLabelItems(currentGanttApiData?.labels || []) : [],
      });

      if (expandedProjects.has(project.id) && isExpanded && isDataReady) {
        // ── Project Tasks ──────────────────────────────────────────────────
        const tasks: any[] = currentGanttApiData?.tasks || [];
        for (const task of tasks) {
          const taskId = task.taskId || task.id;
          rows.push({
            type: 'task',
            id: taskId,
            name: task.name,
            startDate: task.startTime || null,
            endDate: task.endTime || null,
            color: task.color || '#6366f1',
            variant: 'child',
            parentId: project.id,
            rootParentId: project.id,
            labels: mapToGanttLabelItems(task.labels || []),
          });


          // Recursive subtasks if this project task is expanded
          if (expandedNodes.has(taskId)) {
            insertSubtaskRows(taskId, ganttDataMap, expandedNodes, seenIds, rows, taskId);
          }
        }

      }
    }

    return rows;
  }, [projects, expandedProjectId, currentGanttApiData, ganttLoading, ganttFetching, expandedProjects, expandedNodes, ganttDataMap]);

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
            />
          </div>

          <div className="flex-1 h-full overflow-hidden">
            <GanttView
              visibleRows={visibleRows}
              activeProjectId={expandedProjectId}
              onUpdateTaskDuration={onUpdateTaskDuration}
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
