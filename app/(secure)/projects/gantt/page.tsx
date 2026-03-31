/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo, useCallback } from "react";
import GanttTabContent from "@/components/modules/dashboard/allProjects/components/GanttTabContent";
import { useProject } from "../../../../components/modules/dashboard/allProjects/components/ProjectContext";
import {
  useGetProjectGanttChartDataQuery,
  useUpdateProjectTaskDurationMutation,
  useDeleteProjectLabelEventMutation,
} from "@/lib/api/projectsApi";

const ProjectsGanttPage = () => {
  const {
    statusFilter,
    statuses,
    sortBy,
    projectIdFromUrl,
  } = useProject();

  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(() => {
    const set = new Set<string>();
    if (projectIdFromUrl) set.add(projectIdFromUrl);
    return set;
  });

  // 👇 Sync expandedProjects if projectIdFromUrl changes (React 19 render-phase pattern)
  const [prevProjectId, setPrevProjectId] = useState(projectIdFromUrl);
  if (projectIdFromUrl !== prevProjectId) {
    setPrevProjectId(projectIdFromUrl);
    setExpandedProjects(new Set(projectIdFromUrl ? [projectIdFromUrl] : []));
  }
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
    currentData: currentGanttApiData,
    isLoading: ganttLoading,
    isFetching: ganttFetching,
    error: ganttError,
  } = useGetProjectGanttChartDataQuery(expandedProjectId as string, {
    skip: !expandedProjectId,
  });

  const [updateTaskDuration] = useUpdateProjectTaskDurationMutation();
  const [deleteLabelEvent] = useDeleteProjectLabelEventMutation();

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

  const handleUpdateTaskDuration = useCallback(
    (params: any) => {
      if (!expandedProjectId) return Promise.reject("No project expanded");
      return updateTaskDuration({ ...params, id: expandedProjectId });
    },
    [expandedProjectId, updateTaskDuration]
  );

  const handleDeleteLabelEvent = useCallback(
    (params: any) => deleteLabelEvent({ ...params }),
    [deleteLabelEvent]
  );

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
      <GanttTabContent
        statusFilter={statusFilter}
        statuses={statuses}
        expandedProjects={expandedProjects}
        expandedProjectId={expandedProjectId}
        onToggleProject={onToggleProject}
        ganttApiData={ganttApiData}
        currentGanttApiData={currentGanttApiData}
        ganttLoading={ganttLoading}
        ganttFetching={ganttFetching}
        ganttError={ganttError}
        apiSort={apiSort}
        sortBy={sortBy}
        isGanttSidebarOpen={isGanttSidebarOpen}
        setIsGanttSidebarOpen={setIsGanttSidebarOpen}
        onUpdateTaskDuration={handleUpdateTaskDuration}
        onDeleteLabelEvent={handleDeleteLabelEvent}
        singleProjectId={projectIdFromUrl}
      />
    </div>
  );
};

export default ProjectsGanttPage;