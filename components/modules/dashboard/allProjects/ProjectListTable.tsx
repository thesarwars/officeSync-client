
"use client";
import React from "react";
import ProjectsTable from "../commonComponent/ProjectsTableLists";
import { ProjectStatus as StatusData } from "@/types/projects/Projects";

interface ProjectListTableProps {
  statuses: StatusData[];
  sortBy?: string;
  sortOrder?: string;
  prioritySort?: string;
  isLoading?: boolean;
}

const ProjectListTable: React.FC<ProjectListTableProps> = ({ 
  statuses, 
  sortBy, 
  sortOrder,
  prioritySort,
  isLoading,
}) => {
  return (
    <ProjectsTable 
      statuses={statuses} 
      sortBy={sortBy}
      sortOrder={sortOrder}
      prioritySort={prioritySort}
      isLoading={isLoading}
    />
  );
};

export default ProjectListTable;
