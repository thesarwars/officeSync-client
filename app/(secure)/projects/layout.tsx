"use client";

import React from "react";
import ProjectHeader from "@/components/modules/dashboard/allProjects/ProjectHeader";
import ProjectToolbar from "@/components/modules/dashboard/allProjects/ProjectToolbar";
import CreateProjectDrawer from "@/components/modules/dashboard/allProjects/CreateProjectDrawer";
import { ProjectProvider, useProject } from "../../../components/modules/dashboard/allProjects/components/ProjectContext";
import { usePathname, useRouter } from "next/navigation";

const ProjectLayoutContent = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { 
    setIsDrawerOpen, 
    isDrawerOpen, 
    statusFilter, 
    setStatusFilter, 
    priorityFilter, 
    setPriorityFilter, 
    sortBy, 
    setSortBy, 
    statuses, 
    projectIdFromUrl,
    deletedOnly,
    setDeletedOnly,
  } = useProject();

  const activeView = pathname.split("/").pop() || "list";

  const handleViewChange = (view: string) => {
    router.push(`/projects/${view}`);
  };

  return (
    <div className="flex flex-col h-full px-4 md:px-6 pt-20 md:pt-0 bg-gray-50 overflow-hidden">
      <div className="shrink-0">
        <ProjectHeader 
          onCreateProject={() => setIsDrawerOpen(true)} 
          projectIdFromUrl={projectIdFromUrl}
        />
      </div>

      <div className="shrink-0 bg-gray-50 pb-4">
        <ProjectToolbar
          activeView={activeView}
          onViewChange={handleViewChange}
          onStatusFilterChange={setStatusFilter}
          currentStatusFilter={statusFilter}
          onPriorityFilterChange={setPriorityFilter}
          currentPriorityFilter={priorityFilter}
          onSortChange={setSortBy}
          currentSort={sortBy}
          statuses={statuses}
          projectIdFromUrl={projectIdFromUrl}
          deletedOnly={deletedOnly}
          onDeletedOnlyChange={setDeletedOnly}
        />
      </div>

  

      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        {children}
      </div>

      <CreateProjectDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
      />
    </div>
  );
};

const ProjectLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <ProjectProvider>
      <ProjectLayoutContent>{children}</ProjectLayoutContent>
    </ProjectProvider>
  );
};

export default ProjectLayout;