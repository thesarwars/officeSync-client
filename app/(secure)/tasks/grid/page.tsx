"use client";

import React, { useMemo } from "react";
import TaskBoard from "@/components/modules/dashboard/allTasks/TasksGrid/TaskBoard";
import { useTask } from "@/components/modules/dashboard/allTasks/components/TaskContext";
import { filterStatusesByName, mapSortToApi, TASK_SORT_DEFAULT } from "@/lib/utils/listSort";

const TasksGridPage = () => {
  const {
    statusFilter,
    priorityFilter,
    sortBy,
    statuses,
    projectIdFromUrl,
    projectFilter,
    statusesLoading,
    parentTaskIdFromUrl,
  } = useTask();

  // Map UI sort options to API parameters
  const apiSort = useMemo(() => {
    return mapSortToApi(sortBy, TASK_SORT_DEFAULT);
  }, [sortBy]);

  // Filter statuses based on selected filter
  const filteredStatuses = useMemo(() => {
    return filterStatusesByName(statuses, statusFilter);
  }, [statuses, statusFilter]);

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 bg-gray-50 pb-6 lg:pb-0">
      <div className="flex-1 min-h-0 ">
        <TaskBoard
          statuses={filteredStatuses}
          projectId={projectFilter !== "All" ? projectFilter : (projectIdFromUrl || undefined)}
          parentTaskId={parentTaskIdFromUrl || undefined}
          sortBy={apiSort.sortBy}
          sortOrder={apiSort.sortOrder}
          priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
          isLoading={statusesLoading}
        />
      </div>
    </div>
  );
};

export default TasksGridPage;