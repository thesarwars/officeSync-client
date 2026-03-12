/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo, useCallback } from "react";
import GanttTabContent from "@/components/modules/dashboard/allProjects/components/GanttTabContent";
import { useProject } from "../../../../components/modules/dashboard/allProjects/components/ProjectContext";
import { 
  useGetProjectGanttChartDataQuery, 
  useUpdateProjectTaskDurationMutation, 
  useUpdateProjectLabelEventMutation, 
  useDeleteProjectLabelEventMutation 
} from "@/lib/api/projectsApi";

const ProjectsGanttPage = () => {
  const { 
    statusFilter, 
    statuses, 
    sortBy, 
    ganttScrollToToday, 
    ganttViewMode 
  } = useProject();

  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());
  const expandedProjectId = expandedProjects.size > 0 ? Array.from(expandedProjects)[0] : null;
  const [isGanttSidebarOpen, setIsGanttSidebarOpen] = useState(true);

  const apiSort = useMemo(() => {
    const mapping: Record<string, { sortBy?: string; sortOrder?: string }> = {
      "New to Old": { sortBy: "createdAt", sortOrder: "desc" },
      "Old to New": { sortBy: "createdAt", sortOrder: "asc" },
      "Name (A-Z)": { sortBy: "name", sortOrder: "asc" },
      "Name (Z-A)": { sortBy: "name", sortOrder: "desc" },
    };
    return mapping[sortBy] || { sortBy: "createdAt", sortOrder: "desc" };
  }, [sortBy]);

  const { 
    data: ganttApiData, 
    isLoading: ganttLoading, 
    isFetching: ganttFetching,
    error: ganttError 
  } = useGetProjectGanttChartDataQuery(
    expandedProjectId as string,
    { skip: !expandedProjectId }
  );

  const [updateTaskDuration] = useUpdateProjectTaskDurationMutation();
  const [updateLabelEvent] = useUpdateProjectLabelEventMutation();
  const [deleteLabelEvent] = useDeleteProjectLabelEventMutation();

  const ganttData = useMemo(() => {
    if (!expandedProjectId) return undefined;
    const isOurData = ganttApiData?.project?.id === expandedProjectId;
    return { projectId: expandedProjectId, tasks: isOurData ? (ganttApiData?.tasks || []) : [] };
  }, [expandedProjectId, ganttApiData]);

  const onToggleProject = useCallback((projectId: string) => {
    setExpandedProjects(prev => {
      const next = new Set(prev);
      if (next.has(projectId)) {
        next.delete(projectId);
      } else {
        next.clear();
        next.add(projectId);
      }
      return next;
    });
  }, []);

  const handleUpdateTaskDuration = useCallback((params: any) => {
    if (!expandedProjectId) return Promise.reject("No project expanded");
    return updateTaskDuration({ ...params, id: expandedProjectId });
  }, [expandedProjectId, updateTaskDuration]);

  const handleUpdateLabelEvent = useCallback((params: any) => {
    if (!expandedProjectId) return Promise.reject("No project expanded");
    return updateLabelEvent({ ...params, id: expandedProjectId });
  }, [expandedProjectId, updateLabelEvent]);

  const handleDeleteLabelEvent = useCallback((params: any) => {
    return deleteLabelEvent({ ...params });
  }, [deleteLabelEvent]);

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
      <GanttTabContent
        statusFilter={statusFilter}
        statuses={statuses}
        onToggleProject={onToggleProject}
        expandedProjects={expandedProjects}
        expandedProjectId={expandedProjectId}
        ganttData={ganttData}
        ganttApiData={ganttApiData}
        ganttLoading={ganttLoading}
        ganttFetching={ganttFetching}
        ganttError={ganttError}
        apiSort={apiSort}
        sortBy={sortBy}
        isGanttSidebarOpen={isGanttSidebarOpen}
        setIsGanttSidebarOpen={setIsGanttSidebarOpen}
        ganttScrollToToday={ganttScrollToToday}
        ganttViewMode={ganttViewMode}
        onUpdateTaskDuration={handleUpdateTaskDuration}
        onUpdateLabelEvent={handleUpdateLabelEvent}
        onDeleteLabelEvent={handleDeleteLabelEvent}
      />
    </div>
  );
};

export default ProjectsGanttPage;