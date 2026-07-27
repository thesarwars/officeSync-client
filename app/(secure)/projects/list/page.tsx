"use client";

import React, { useMemo } from "react";
import ProjectListTable from "@/components/modules/dashboard/allProjects/ProjectListTable";
import { useProject } from "../../../../components/modules/dashboard/allProjects/components/ProjectContext";
import { filterStatusesByName, mapSortToApi, PROJECT_SORT_DEFAULT } from "@/lib/utils/listSort";

const ProjectsListPage = () => {
  const { statusFilter, priorityFilter, sortBy, statuses, isLoadingStatuses, deletedOnly } = useProject();

  const filteredStatuses = useMemo(() => {
    return filterStatusesByName(statuses, statusFilter);
  }, [statuses, statusFilter]);

  const apiSort = useMemo(() => {
    return mapSortToApi(sortBy, PROJECT_SORT_DEFAULT);
  }, [sortBy]);

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 pb-6 lg:pb-0">
      <div className="flex-1 bg-white rounded-lg overflow-auto">
        <div className="min-w-[850px] py-4">
          <ProjectListTable
            statuses={filteredStatuses}
            sortBy={apiSort.sortBy}
            sortOrder={apiSort.sortOrder}
            priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
            isLoading={isLoadingStatuses}
            deletedOnly={deletedOnly}
          />
        </div>
      </div>
    </div>
  );
};

export default ProjectsListPage;