/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo } from "react";
import ProjectBoard from "@/components/modules/dashboard/allProjects/ProjectBoard";
import { useProject } from "../../../../components/modules/dashboard/allProjects/components/ProjectContext";

const ProjectsGridPage = () => {
  const { statusFilter, priorityFilter, sortBy, statuses, isLoadingStatuses } = useProject();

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
    <div className="flex-1 h-full flex flex-col overflow-hidden min-h-0 bg-gray-50 pb-6 lg:pb-0">
      <div className="flex-1 min-h-0 pb-4">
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