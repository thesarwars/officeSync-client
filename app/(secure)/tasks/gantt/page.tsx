"use client";

import React, { useMemo, useState } from "react";
import GanttTabContent from "@/components/modules/dashboard/allTasks/components/GanttTabContent";
import { useTask } from "@/components/modules/dashboard/allTasks/components/TaskContext";

const TasksGanttPage = () => {
  const {
    priorityFilter,
    sortBy,
    projectIdFromUrl,
    taskIdFromUrl,
  } = useTask();

  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(() => {
    const set = new Set<string>();
    if (taskIdFromUrl) set.add(taskIdFromUrl);
    return set;
  });

  // 👇 React 19 Render-phase sync
  const [prevTaskId, setPrevTaskId] = useState(taskIdFromUrl);
  if (taskIdFromUrl !== prevTaskId) {
    setPrevTaskId(taskIdFromUrl);
    if (taskIdFromUrl) {
      setExpandedTasks(new Set([taskIdFromUrl]));
    }
  }

  const apiSort = useMemo(() => {
    const mapping: Record<string, { sortBy?: string; sortOrder?: string }> = {
      "New to Old": { sortBy: "createdAt", sortOrder: "desc" },
      "Old to New":  { sortBy: "createdAt", sortOrder: "asc"  },
      "Name (A-Z)":  { sortBy: "name",      sortOrder: "asc"  },
      "Name (Z-A)":  { sortBy: "name",      sortOrder: "desc" },
    };
    return mapping[sortBy] || { sortBy: undefined, sortOrder: undefined };
  }, [sortBy]);

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
      <GanttTabContent
        projectId={projectIdFromUrl || undefined}
        sortBy={apiSort.sortBy}
        sortOrder={apiSort.sortOrder}
        priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
        singleTaskId={taskIdFromUrl}
        initialExpandedTasks={expandedTasks}
      />
    </div>
  );
};

export default TasksGanttPage;