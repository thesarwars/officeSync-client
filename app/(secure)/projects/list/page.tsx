/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo } from "react";
import ProjectListTable from "@/components/modules/dashboard/allProjects/ProjectListTable";
import { useProject } from "../../../../components/modules/dashboard/allProjects/components/ProjectContext";

const ProjectsListPage = () => {
  const { statusFilter, priorityFilter, sortBy, statuses, isLoadingStatuses, deletedOnly } = useProject();

  const filteredStatuses = useMemo(() => {
    if (statusFilter === "All") return statuses;
    return statuses?.filter((s: any) => s?.name === statusFilter);
  }, [statuses, statusFilter]);

  const apiSort = useMemo(() => {
    const mapping: Record<string, { sortBy?: string; sortOrder?: string }> = {
      "New to Old": { sortBy: "createdAt", sortOrder: "desc" },
      "Old to New": { sortBy: "createdAt", sortOrder: "asc" },
      "Name (A-Z)": { sortBy: "name", sortOrder: "asc" },
      "Name (Z-A)": { sortBy: "name", sortOrder: "desc" },
    };
    return mapping[sortBy] || { sortBy: "createdAt", sortOrder: "desc" };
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