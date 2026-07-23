"use client";

import React, { useMemo } from "react";
import ProjectBoard from "@/components/modules/dashboard/allProjects/ProjectBoard";
import { useProject } from "../../../../components/modules/dashboard/allProjects/components/ProjectContext";
import { filterStatusesByName, mapSortToApi, PROJECT_SORT_DEFAULT } from "@/lib/utils/listSort";

const ProjectsGridPage = () => {
  const { statusFilter, priorityFilter, sortBy, statuses, isLoadingStatuses } = useProject();

  const filteredStatuses = useMemo(() => {
    return filterStatusesByName(statuses, statusFilter);
  }, [statuses, statusFilter]);

  const apiSort = useMemo(() => {
    return mapSortToApi(sortBy, PROJECT_SORT_DEFAULT);
  }, [sortBy]);

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 bg-gray-50 pb-6 lg:pb-0">
      <div className="flex-1 min-h-0 ">
        <ProjectBoard
          statuses={filteredStatuses}
          sortBy={apiSort.sortBy}
          sortOrder={apiSort.sortOrder}
          priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
          isLoading={isLoadingStatuses}
        />
      </div>
    </div>
  );
};

export default ProjectsGridPage;