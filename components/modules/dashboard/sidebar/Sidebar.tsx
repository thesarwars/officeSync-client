/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import CollapsedSidebar from "./CollapsedSidebar";
import OpenSidebar from "./OpenSidebar";

interface SidebarProps {
  projects: any[];
  isLoading: boolean;
  isError: boolean;
  onOpenCreateProject: () => void;
  onOpenCreateTask: () => void;
  onOpenCreateTeam: () => void;
  onOpenMemberModal: () => void;
  onOpenQuickTask?: (projectId: string) => void;
}

const Sidebar = ({ 
  projects, 
  isLoading, 
  isError, 
  onOpenCreateProject,
  onOpenCreateTask,
  onOpenCreateTeam,
  onOpenMemberModal,
  onOpenQuickTask
}: SidebarProps) => {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <>
      {/* Mobile/Tablet/Laptop (LG and below) - Always Collapsed */}
      <CollapsedSidebar
        className="block xl:hidden"
        onOpenCreateProject={onOpenCreateProject}
        projects={projects}
        isLoading={isLoading}
        isError={isError}
        pathname={pathname}
      />

      {/* Desktop (XL) - Toggleable */}
      {isCollapsed ? (
        <CollapsedSidebar
          className="hidden xl:flex"
          showToggle={true}
          onToggle={() => setIsCollapsed(false)}
          onOpenCreateProject={onOpenCreateProject}
          projects={projects}
          isLoading={isLoading}
          isError={isError}
          pathname={pathname}
        />
      ) : (
        <OpenSidebar
          className="hidden xl:flex"
          onToggle={() => setIsCollapsed(true)}
          onOpenCreateProject={onOpenCreateProject}
          onOpenCreateTask={onOpenCreateTask}
          onOpenCreateTeam={onOpenCreateTeam}
          onOpenMemberModal={onOpenMemberModal}
          onOpenQuickTask={onOpenQuickTask}
          projects={projects}
          isLoading={isLoading}
          isError={isError}
          pathname={pathname}
        />
      )}
    </>
  );
};

export default Sidebar;

