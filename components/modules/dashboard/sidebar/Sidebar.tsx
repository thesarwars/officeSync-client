/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import CreateProjectDrawer from "../allProjects/CreateProjectDrawer";
import CollapsedSidebar from "./CollapsedSidebar";
import OpenSidebar from "./OpenSidebar";

interface SidebarProps {
  projects: any[];
  isLoading: boolean;
  isError: boolean;
}

const Sidebar = ({ projects, isLoading, isError }: SidebarProps) => {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);

  return (
    <>
      {/* Mobile/Tablet/Laptop (LG and below) - Always Collapsed */}
      <CollapsedSidebar
        className="block xl:hidden"
        onOpenCreateProject={() => setIsCreateProjectOpen(true)}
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
          onOpenCreateProject={() => setIsCreateProjectOpen(true)}
          projects={projects}
          isLoading={isLoading}
          isError={isError}
          pathname={pathname}
        />
      ) : (
        <OpenSidebar
          className="hidden xl:flex"
          onToggle={() => setIsCollapsed(true)}
          onOpenCreateProject={() => setIsCreateProjectOpen(true)}
          projects={projects}
          isLoading={isLoading}
          isError={isError}
          pathname={pathname}
        />
      )}

      <CreateProjectDrawer
        isOpen={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
      />
    </>
  );
};

export default Sidebar;

