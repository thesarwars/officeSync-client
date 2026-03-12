
"use client";

import React, { useMemo } from "react";
import GanttTabContent from "@/components/modules/dashboard/allTasks/components/GanttTabContent";
import { useTask } from "@/components/modules/dashboard/allTasks/components/TaskContext";

const TasksGanttPage = () => {
  const {
    priorityFilter,
    sortBy,
    statuses,
    ganttScrollToToday,
    ganttViewMode,
    projectIdFromUrl,
  } = useTask();

  // Map UI sort options to API parameters
  const apiSort = useMemo(() => {
    const mapping: Record<string, { sortBy?: string; sortOrder?: string }> = {
      "New to Old": { sortBy: "createdAt", sortOrder: "desc" },
      "Old to New": { sortBy: "createdAt", sortOrder: "asc" },
      "Name (A-Z)": { sortBy: "name", sortOrder: "asc" },
      "Name (Z-A)": { sortBy: "name", sortOrder: "desc" },
      "Date Created": { sortBy: "createdAt", sortOrder: "desc" },
      "End Date": { sortBy: "endDate", sortOrder: "desc" },
    };
    return mapping[sortBy] || { sortBy: undefined, sortOrder: undefined };
  }, [sortBy]);

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
      <GanttTabContent
        statuses={statuses}
        projectId={projectIdFromUrl || undefined}
        sortBy={apiSort.sortBy}
        sortOrder={apiSort.sortOrder}
        priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
        ganttScrollToToday={ganttScrollToToday}
        ganttViewMode={ganttViewMode}
      />
    </div>
  );
};

export default TasksGanttPage;