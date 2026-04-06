/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

/**
 * GanttTabContent (Projects module)
 *
 * ARCHITECTURE (Recursive & Optimized)
 * ─────────────────────────────────────
 * • expandedNodes: Set of project and task IDs that are expanded.
 * • Subscriber pattern: Each expanded task ID gets a <TaskGanttQuerySubscriber />.
 * • ganttDataMap: Maps ID -> { data, error, tasks, labels }.
 * • visibleRows: Recursively built by walking the projects, then tasks and their expansions.
 */

import React, { memo, useState, useCallback, useMemo, useRef, useLayoutEffect } from "react";
import { BsLayoutSidebarInset, BsLayoutSidebar } from "react-icons/bs";
import GanttView from "@/components/shared/gantt/GanttView";
import GanttProjectsTaskList from "../gantt/GanttProjectsTaskList";
import { GanttVisibleRow, GanttLabelItem } from "@/components/shared/gantt/types";
import { useProjectStatusData } from "../../../../../hooks/projects/useProjectStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { normalizeToUtcTimestamp } from "@/components/shared/gantt/hooks/useGanttTimeline";
import { useGetProjectByIdQuery, useGetProjectGanttChartDataQuery, useDeleteProjectLabelEventMutation, useUpdateProjectTaskDurationMutation } from "@/lib/api/projectsApi";
import {
  GANTT_ROW_STATUS_EVENT,
  GanttRowStatusDetail,
} from "@/components/shared/gantt/hooks/useGanttInteractions";
import TaskGanttQuerySubscriber from "@/components/shared/gantt/components/TaskGanttQuerySubscriber";
import { useDeleteTaskLabelEventMutation } from "@/lib/api/tasksApi";



import { useGanttSidebarResize } from "@/components/shared/gantt/hooks/useGanttSidebarResize";


// ─── Constants ────────────────────────────────────────────────────────────────
const EMPTY_LABELS: GanttLabelItem[] = [];

function mapToGanttLabelItems(labels: any[]): GanttLabelItem[] {
  if (!labels || !Array.isArray(labels) || labels.length === 0) return EMPTY_LABELS;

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
  apiSort,
  singleProjectId,
}: any) => {
  // ─── Sidebar Resizing ─────────────────────────────────────────────────────
  const { sidebarWidth, isDragging, containerRef, handleMouseDown, handleTouchStart } = useGanttSidebarResize("gantt-projects-sidebar-width");

  // console.log("Project GanttTabContent Rendering")
  const [isGanttSidebarOpen, setIsGanttSidebarOpen] = useState(true);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(() => {
    const set = new Set<string>();
    if (singleProjectId) set.add(String(singleProjectId));
    return set;
  });
  
  // ─── Sync expandedNodes if singleProjectId changes (React 19 pattern) ──────
  const [prevSingleProjectId, setPrevSingleProjectId] = useState(singleProjectId);
  if (singleProjectId !== prevSingleProjectId) {
    setPrevSingleProjectId(singleProjectId);
    if (singleProjectId) {
      // Clear previous and focus only on the project from URL
      setExpandedNodes(new Set([String(singleProjectId)]));
    } else if (prevSingleProjectId) {
      // User exited focus mode (clicked "All Projects") -> Clear old expansions for a clean view
      setExpandedNodes(new Set());
    }
  }

  const [ganttDataMap, setGanttDataMap] = useState<Record<string, any>>({});
  const [loadingNodes, setLoadingNodes] = useState<Set<string>>(new Set());

  const loadingIdsRef = useRef<Set<string>>(new Set());
  const rowCacheRef = useRef<Map<string, GanttVisibleRow>>(new Map());
  const labelsCacheRef = useRef<Map<string, { source: any[]; mapped: GanttLabelItem[] }>>(new Map());
  const taskToProjectMapRef = useRef<Map<string, string>>(new Map());

  const knownProjectIdsRef = useRef<Set<string>>(new Set());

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

  // ─── Project list data ─────────────────────────────────────────────────────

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
      skip: !!singleProjectId,
    });

  const { data: singleProjectData, isLoading: isSingleLoading } = useGetProjectByIdQuery(singleProjectId as string, {
    skip: !singleProjectId,
  });

  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore: singleProjectId ? false : hasMore,
    isLoading: isFetching || isSingleLoading,
  });

  const projects = useMemo(() => {
    const list = (singleProjectId && singleProjectData) ? [singleProjectData] : rawProjects;
    
    // Optimized: Mark these as known Projects during the render phase
    list?.forEach(p => knownProjectIdsRef.current.add(String(p.id)));
    
    return list;
  }, [rawProjects, singleProjectId, singleProjectData]);

  // ─── Expansion & Data Fetching (Subscriber Pattern) ───────────────────────

  const handleDataReceived = useCallback((nodeId: string, data: any, isLoading: boolean, error: any) => {
    const wasLoading = loadingIdsRef.current.has(nodeId);
    if (isLoading !== wasLoading) {
      if (isLoading) {
        loadingIdsRef.current.add(nodeId);
        setLoadingNodes(prev => new Set(prev).add(nodeId));
      } else {
        loadingIdsRef.current.delete(nodeId);
        setLoadingNodes(prev => {
          const next = new Set(prev);
          next.delete(nodeId);
          return next;
        });
      }
      
      window.dispatchEvent(
        new CustomEvent(GANTT_ROW_STATUS_EVENT, {
          detail: { id: nodeId, isUpdating: isLoading } as GanttRowStatusDetail,
        })
      );
    }
    if (isLoading) return;

    setGanttDataMap(prev => {
      const current = prev[nodeId];
      if (current?.data === data && current?.error === error && (wasLoading ? !loadingIdsRef.current.has(nodeId) : true)) return prev;
      
      if (wasLoading) {
        setLoadingNodes(prevNodes => {
          const next = new Set(prevNodes);
          next.delete(nodeId);
          return next;
        });
      }

      return {
        ...prev,
        [nodeId]: {
          data,
          error,
          tasks:    data?.tasks    || data?.subTasks || [],
          subTasks: data?.subTasks || [],
          labels:   mapToGanttLabelItems(data?.labels || []),
        },
      };
    });
  }, []);

  const onToggleNode = useCallback((nodeId: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  }, []);

  // ─── Mutations ────────────────────────────────────────────────────────────
  
  const [updateProjectTaskDuration] = useUpdateProjectTaskDurationMutation();
  const [deleteTaskLabelEvent] = useDeleteTaskLabelEventMutation();
  const [deleteProjectLabelEvent] = useDeleteProjectLabelEventMutation();

  const getStableLabels = useCallback((nodeId: string, sourceLabels: any[]) => {
    if (!sourceLabels || sourceLabels.length === 0) return EMPTY_LABELS;
    
    const cached = labelsCacheRef.current.get(nodeId);
    if (cached && cached.source === sourceLabels) {
      return cached.mapped;
    }
    
    const mapped = mapToGanttLabelItems(sourceLabels);
    labelsCacheRef.current.set(nodeId, { source: sourceLabels, mapped });
    return mapped;
  }, []);

  const handleUpdateTaskDuration = useCallback(async (params: any) => {
    try {
      // Find the root project ID for this task to ensure correct API routing
      // params.id is currently the parentId, but projectsApi expects the project ID.
      const projectId = taskToProjectMapRef.current.get(String(params.taskId)) || String(params.id);
      
      const result = await updateProjectTaskDuration({
        id: projectId,
        taskId: params.taskId,
        parentId: params.id, // The parentId (which might be a Task ID) for correct cache patching
        data: params.data
      }).unwrap();
      
      return result;
    } catch (error) {
      console.error("[GanttUpdate] Project duration mutation failed", error);
      throw error;
    }
  }, [updateProjectTaskDuration]);

  const handleDeleteLabelEvent = useCallback((params: { id: string; parentId?: string; rootId?: string; rowType: string; labelId: string; eventId: string }) => {
    if (params.rowType === 'project') {
      return deleteProjectLabelEvent({ 
        id: params.id, 
        labelId: params.labelId, 
        eventId: params.eventId 
      }).unwrap();
    }
    // For task labels inside a Project Gantt, the rootId is the Project ID (cache key)
    // while params.id is the Task ID (API target) and parentId is the immediate owner.
    return deleteTaskLabelEvent({ 
      id: params.id, 
      parentId: params.parentId,
      rootId: params.rootId,
      rootType: 'project',
      labelId: params.labelId, 
      eventId: params.eventId 
    }).unwrap();
  }, [deleteTaskLabelEvent, deleteProjectLabelEvent]);

  // ─── visibleRows ──────────────────────────────────────────────────────────

  const stableLabelsMap = useMemo(() => {
    const map = new Map<string, GanttLabelItem[]>();
    for (const [id, nodeData] of Object.entries(ganttDataMap)) {
      if (nodeData?.labels) {
        map.set(id, nodeData.labels);
      }
    }
    return map;
  }, [ganttDataMap]);

  const insertNestedRows = useCallback((
    targetId: string,
    seenIds: Set<string>,
    rows: GanttVisibleRow[],
    rootParentId: string,
    rowCache: Map<string, GanttVisibleRow>,
    nextCache: Map<string, GanttVisibleRow>,
    taskToProjectMap: Map<string, string>
  ) => {
    if (seenIds.has(targetId)) return;
    seenIds.add(targetId);

    const nodeData = ganttDataMap[targetId];
    if (!nodeData) {
      rows.push({
        type: 'loading',
        id: `${targetId}-loading`,
        name: 'Finding tasks...',
        rootParentId
      } as any);
      return;
    }

    const children = nodeData.tasks || nodeData.subTasks || [];
    if (children.length === 0) {
      rows.push({
        type: 'no-data',
        id: `${targetId}-no-data`,
        parentId: targetId,
      });
      return;
    }

    for (const child of children) {
      const childId = child.taskId || child.id;
      const isExpanded = expandedNodes.has(childId);
      
      const nodeInfo = isExpanded ? ganttDataMap[childId] : null;
      const detailedData = nodeInfo?.data;
      const detailObj = detailedData?.task || detailedData?.project;

      const rawStart = detailObj?.startTime || detailObj?.startDate || 
                      detailedData?.startTime || detailedData?.startDate || 
                      child.startTime || child.startDate;
      const sStart = normalizeToUtcTimestamp(rawStart);
      
      const rawEnd = detailObj?.endTime || detailObj?.endDate || 
                    detailedData?.endTime || detailedData?.endDate || 
                    child.endTime || child.endDate;
      const sEnd = normalizeToUtcTimestamp(rawEnd);

      const sLabels = (isExpanded && stableLabelsMap.get(childId)) || getStableLabels(childId, child.labels || []);

      const prevRow = rowCache.get(childId);
      let row: GanttVisibleRow;

      const isProjectDirectChild = (nodeData.project || nodeData.id === rootParentId);
      const rowType = isProjectDirectChild ? 'task' : 'subtask';

      const isMatch = 
        prevRow &&
        prevRow.type === rowType &&
        prevRow.name === child.name &&
        prevRow.startDate === sStart &&
        prevRow.endDate === sEnd &&
        prevRow.labels === sLabels &&
        prevRow.isExpanded === isExpanded;

      if (isMatch) {
        row = prevRow!;
      } else {
        row = {
          type: rowType as any,
          id: childId,
          name: child.name,
          startDate: sStart,
          endDate: sEnd,
          color: child.color || child.status?.color || '#6366f1',
          variant: isProjectDirectChild ? 'child' : undefined,
          parentId: targetId,
          rootParentId,
          isLoading: false,
          isExpanded: isExpanded,
          labels: sLabels,
        };
      }

      rows.push(row);
      nextCache.set(childId, row);
      taskToProjectMap.set(childId, rootParentId);

      if (isExpanded) {
        insertNestedRows(childId, seenIds, rows, rootParentId, rowCache, nextCache, taskToProjectMap);
      }
    }
  }, [ganttDataMap, expandedNodes, stableLabelsMap, getStableLabels]);

  const { visibleRows, taskToProjectMap } = useMemo(() => {
    const visibleRows: GanttVisibleRow[] = [];
    const nextCache = new Map<string, GanttVisibleRow>();
    const seenIds = new Set<string>();
    
    // Create mapping bridge for recursive row builder
    const taskToProjectMap = new Map<string, string>();

    for (const project of projects) {
      const isExpanded = expandedNodes.has(project.id);
      
      // Determine dates (Priority: Expanded Node's own query > List data)
      const nodeInfo = isExpanded ? ganttDataMap[project.id] : null;
      const detailedData = nodeInfo?.data;
      const apiProject = detailedData?.project;

      const rawStart = apiProject?.startDate || apiProject?.startTime ||
                      project.startDate || (project as any).startTime ||
                      stableTodayTs;
      const displayStart = normalizeToUtcTimestamp(rawStart) || stableTodayTs;
      
      const displayEndRaw = apiProject?.endDate || apiProject?.endTime ||
                           project.endDate || (project as any).endTime;
      const displayEnd = normalizeToUtcTimestamp(displayEndRaw);

      // Labels priority: Expanded Node's own query > List data
      const labels = (isExpanded && stableLabelsMap.get(project.id)) || 
                    getStableLabels(project.id, project.labels || []);

      const prevRow = rowCacheRef.current.get(project.id);
      let row: GanttVisibleRow;

      const isMatch = 
        prevRow &&
        prevRow.type === 'project' &&
        prevRow.name === project.name &&
        prevRow.startDate === displayStart &&
        prevRow.endDate === displayEnd &&
        prevRow.isExpanded === isExpanded &&
        prevRow.labels === labels;

      if (isMatch) {
        row = prevRow!;
      } else {
        row = {
          type: 'project',
          id: project.id,
          name: project.name,
          startDate: displayStart,
          endDate: displayEnd,
          statusColor: project?.status?.color || '#3b82f6',
          rootParentId: project.id,
          isLoading: false,
          isExpanded: isExpanded,
          labels,
        };
      }

      visibleRows.push(row);
      nextCache.set(project.id, row);

      if (isExpanded) {
        insertNestedRows(project.id, seenIds, visibleRows, project.id, rowCacheRef.current, nextCache, taskToProjectMap);
      }
    }

    rowCacheRef.current = nextCache;
    return { visibleRows, taskToProjectMap };
  }, [projects, expandedNodes, ganttDataMap, stableLabelsMap, stableTodayTs, insertNestedRows, getStableLabels]);

  // ─── Ref Safety & Hidden Properties ───────────────────────────────────────
  useLayoutEffect(() => {
    taskToProjectMapRef.current = taskToProjectMap;
    // We attach this to the state object for components that only have access to ganttDataMap
    (ganttDataMap as any).__taskToProjectMap = taskToProjectMap;
  }, [taskToProjectMap, ganttDataMap]);

  return (
    <div 
      ref={containerRef}
      className="flex-1 overflow-hidden min-h-0"
      style={{ "--gantt-sidebar-width": `${sidebarWidth}px` } as any}
    >
      {/* Subscribers for each expanded project/task */}
      <div className="hidden">
        {Array.from(expandedNodes).map(id => {
          // Robust check: Is this ID a project?
          // We check the 'known' set first, then fall back to current list.
          const isProject = knownProjectIdsRef.current.has(id) || projects.some(p => p.id === id);
          if (isProject) {
            return (
              <ProjectGanttQuerySubscriber 
                key={id} 
                projectId={id} 
                onDataReceived={handleDataReceived} 
              />
            );
          }
          return (
            <TaskGanttQuerySubscriber 
              key={id} 
              taskId={id} 
              onDataReceived={handleDataReceived} 
            />
          );
        })}
      </div>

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
            className={`absolute xl:relative z-20 bg-white shadow-xl xl:shadow-none border-r border-gray-200 h-full overflow-hidden ${!isDragging ? "transition-all duration-300 ease-in-out" : ""} ${
              isGanttSidebarOpen ? "translate-x-0 w-[240px] xl:w-(--gantt-sidebar-width)" : "-translate-x-full xl:translate-x-0 xl:w-0"
            }`}
          >
            <GanttProjectsTaskList
              projects={projects}
              onToggleNode={onToggleNode}
              expandedNodes={expandedNodes}
              ganttDataMap={ganttDataMap}
              loadingNodes={loadingNodes}
              isLoading={isLoading || isSingleLoading}
              isFetchingNextPage={isFetchingNextPage}
              hasMore={singleProjectId ? false : hasMore}
              observerRef={observerRef}
              scrollRef={sidebarScrollRef}
            />
          </div>

          {/* Resize Handle */}
          {isGanttSidebarOpen && (
            <div
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
              className="hidden xl:block absolute left-(--gantt-sidebar-width) top-0 bottom-0 w-1.5 cursor-col-resize z-30 hover:bg-blue-400/30 transition-colors group"
            >
              <div className="absolute inset-y-0 left-1/2 w-px bg-gray-100 group-hover:bg-blue-400" />
            </div>
          )}

          {!isGanttSidebarOpen && (
            <div
              className="absolute inset-0 bg-black/20 z-10 xl:hidden animate-in fade-in duration-200"
              onClick={() => setIsGanttSidebarOpen(false)}
            />
          )}

          <div className="flex-1 h-full overflow-hidden">
            <GanttView
              visibleRows={visibleRows}
              activeProjectId={singleProjectId || projects[0]?.id} 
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

/**
 * Helper component for Project-level Gantt fetching
 */
const ProjectGanttQuerySubscriber = memo(({ projectId, onDataReceived }: { projectId: string, onDataReceived: any }) => {
  const { data, isLoading, error } = useGetProjectGanttChartDataQuery(projectId);
  
  React.useEffect(() => {
    onDataReceived(projectId, data, isLoading, error);
  }, [projectId, data, isLoading, error, onDataReceived]);

  return null;
});
ProjectGanttQuerySubscriber.displayName = "ProjectGanttQuerySubscriber";

GanttTabContent.displayName = "GanttTabContent";

export default GanttTabContent;
