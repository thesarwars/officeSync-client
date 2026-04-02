
"use client";

import ProjectsTable from "../commonComponent/ProjectsTableLists";
import { ProjectStatus as StatusData } from "@/types/projects/Projects";

interface ProjectListTableProps {
  statuses: StatusData[];
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
  isLoading?: boolean;
  deletedOnly?: boolean;
}

const ProjectListTable = ({ 
  statuses, 
  sortBy, 
  sortOrder,
  priorityFilter,
  isLoading,
  deletedOnly,
}: ProjectListTableProps) => {
    //console.log("ProjectListTable rendering")
  return (
  
    <ProjectsTable 
      statuses={statuses} 
      sortBy={sortBy}
      sortOrder={sortOrder}
      priorityFilter={priorityFilter}
      isLoading={isLoading}
      deletedOnly={deletedOnly}
    />
  );
};

export default ProjectListTable;
