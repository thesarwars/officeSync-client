/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useMemo } from "react";
import ProjectsTable from "../shared/ProjectsTableLists";
import { Project, ProjectStatus as StatusData } from "@/types/projects/Projects";

interface ProjectListTableProps {
  projects: Project[];
  statuses: StatusData[];
}

const ProjectListTable: React.FC<ProjectListTableProps> = ({ projects, statuses }) => {
  const groupedData = useMemo(() => {
    return statuses.map((status: StatusData) => {
      const statusProjects = projects.filter((p: Project) => p.status?.id === status.id);
      
      // Map API project to Table project format
      const mappedProjects = statusProjects.map((p: Project) => ({
        id: p.id,
        icon: p.icon,
        name: p.name,
        team: typeof p.team === 'object' ? p.team?.name : p.team || "---",
        priority: p.priority || "---",
        lead: p.lead,
        assignees: p.assignees || [],
        endDate: p.endDate,
        startDate: p.startDate,
        status: p.status,
      }));

      return {
        status: status.name,
        statusId: status.id,
        statusColor: status.color, // Hex or tailwind class
        projects: mappedProjects,
      };
    });
  }, [projects, statuses]);

  return <ProjectsTable data={groupedData as any} />;
};

export default ProjectListTable;
