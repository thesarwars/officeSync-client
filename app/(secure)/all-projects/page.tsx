"use client";
import CreateProjectDrawer from "@/components/modules/dashboard/allProjects/CreateProjectDrawer";
import ProjectContent from "@/components/modules/dashboard/allProjects/ProjectContent";
import ProjectHeader from "@/components/modules/dashboard/allProjects/ProjectHeader";
import ProjectToolbar from "@/components/modules/dashboard/allProjects/ProjectToolbar";
import { useState } from "react";

const AllProjectsPage = () => {
  const [activeView, setActiveView] = useState("list");
  const [projects, setProjects] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleCreateProject = () => {
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  const handleFilter = () => {
    console.log("Filter clicked");
  };

  const handleSort = () => {
    console.log("Sort clicked");
  };

  const handleShare = () => {
    console.log("Share clicked");
  };

  return (
    <div className="flex flex-col min-h-screen p-6 bg-gray-50">
      <ProjectHeader onCreateProject={handleCreateProject} />

      <ProjectToolbar
        activeView={activeView}
        onViewChange={setActiveView}
        onFilter={handleFilter}
        onSort={handleSort}
        onShare={handleShare}
      />

      <div className=" w-full rounded-lg bg-white shadow-sm border border-gray-100">
        <ProjectContent
          projects={projects}
          activeView={activeView}
          onCreateProject={handleCreateProject}
        />
      </div>

      <CreateProjectDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
    </div>
  );
};

export default AllProjectsPage;
