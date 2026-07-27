"use client";

import React, { useMemo } from "react";
import TaskTable from "@/components/modules/dashboard/allTasks/TaskTable";
import { useTask } from "@/components/modules/dashboard/allTasks/components/TaskContext";
import { filterStatusesByName, mapSortToApi, TASK_SORT_DEFAULT } from "@/lib/utils/listSort";

const TasksListPage = () => {
  const {
    statusFilter,
    priorityFilter,
    sortBy,
    statuses,
    projectIdFromUrl,
    projectFilter,
    statusesLoading,
    parentTaskIdFromUrl,
    deletedOnly,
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
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
      <div className="flex-1 bg-white rounded-lg overflow-auto">
        <div className="min-w-[850px] py-4">
          <TaskTable
            statuses={filteredStatuses}
            projectId={projectFilter !== "All" ? projectFilter : (projectIdFromUrl || undefined)}
            parentTaskId={parentTaskIdFromUrl || undefined}
            sortBy={apiSort.sortBy}
            sortOrder={apiSort.sortOrder}
            priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
            isLoading={statusesLoading}
            deletedOnly={deletedOnly}
          />
        </div>
      </div>
    </div>
  );
};

export default TasksListPage;