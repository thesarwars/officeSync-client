"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import CreateProjectDrawer from "../allProjects/CreateProjectDrawer";
import CollapsedSidebar from "./CollapsedSidebar";
import OpenSidebar from "./OpenSidebar";

const Sidebar = () => {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);

  // Mock projects data - will be replaced with API data
  const projects = [
    { id: 1, name: "Project 01" },
    { id: 2, name: "Project 02" },
    { id: 3, name: "Project 03" },
  ];

  return (
    <>
      {/* Mobile/Tablet/Laptop (LG and below) - Always Collapsed */}
      <CollapsedSidebar
        className="block xl:hidden"
        onOpenCreateProject={() => setIsCreateProjectOpen(true)}
        projects={projects}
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
          pathname={pathname}
        />
      ) : (
        <OpenSidebar
          className="hidden xl:flex"
          onToggle={() => setIsCollapsed(true)}
          onOpenCreateProject={() => setIsCreateProjectOpen(true)}
          projects={projects}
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

