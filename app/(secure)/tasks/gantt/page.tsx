"use client";

import React, { useMemo } from "react";
import GanttTabContent from "@/components/modules/dashboard/allTasks/components/GanttTabContent";
import { useTask } from "@/components/modules/dashboard/allTasks/components/TaskContext";
import { mapSortToApi, TASK_SORT_DEFAULT } from "@/lib/utils/listSort";

const TasksGanttPage = () => {
  const {
    priorityFilter,
    sortBy,
    taskIdFromUrl,
  } = useTask();

  const apiSort = useMemo(() => {
    return mapSortToApi(sortBy, TASK_SORT_DEFAULT);
  }, [sortBy]);

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
      <GanttTabContent
        // projectId={projectIdFromUrl || undefined}
        sortBy={apiSort.sortBy}
        sortOrder={apiSort.sortOrder}
        priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
        singleTaskId={taskIdFromUrl}
      />
    </div>
  );
};

export default TasksGanttPage;