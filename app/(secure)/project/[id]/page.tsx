"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FaAngleRight } from "react-icons/fa6";
import OverviewSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Overview";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png";
import LeftSideActivityFeed from "@/components/modules/dashboard/ProjectOverview/LeftSideActivityFeed/LeftSideActivityFeed";
import RightSideProjectDetails from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/RightSideProjectDetails";
import RightSideProjectDetailsSidebar from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/RightSideProjectDetailsSidebar";
import SideBarTogglingSVGComponent from "@/public/assets/dashboard-svg/SideBarToggling";

const ProjectOverviewPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="bg-gray-50 px-4 sm:px-6 pt-24 md:pt-6 lg:pt-0 flex flex-col">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between pb-5">
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-hide">
          <p className="text-gray-500 flex items-center gap-1 sm:gap-2 whitespace-nowrap text-xs sm:text-sm md:text-base">
            Projects <FaAngleRight className="text-xs sm:text-sm" />
          </p>
          <div className="flex text-gray-950 items-center gap-1 font-medium whitespace-nowrap text-xs sm:text-sm md:text-base">
            <Image src={project1} alt="Project icon" width={14} height={14} className="sm:w-4 sm:h-4" />{" "}
            <p>Project name 1</p>
          </div>
          <div className="flex text-gray-950 bg-gray-100 rounded-lg px-1.5 sm:px-2 py-0.5 sm:py-1 items-center gap-1 whitespace-nowrap text-xs sm:text-sm md:text-base">
            <OverviewSVGComponent className="w-3 h-3 sm:w-4 sm:h-4" />
            <p>Overview</p>
          </div>
          <div className="flex text-gray-950 border rounded-lg border-gray-200 px-1.5 sm:px-2 py-0.5 sm:py-1 items-center gap-1 whitespace-nowrap text-xs sm:text-sm md:text-base">
            <TaskSVGComponent className="w-3 h-3 sm:w-4 sm:h-4" />
            <p>Tasks</p>
          </div>
        </div>

        {/* Sidebar Toggle Button - Visible only on md and sm screens */}
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="md:block lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors ml-2 shrink-0"
          aria-label="Toggle project details"
        >
          <SideBarTogglingSVGComponent color="#09090B" />
        </button>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 overflow-hidden ">
        {/* Left Side - Activity Feed with horizontal scroll */}
        <div className="lg:col-span-7 overflow-x-auto overflow-y-auto">
          <div className="min-w-[320px] h-full">
            <LeftSideActivityFeed />
          </div>
        </div>

        {/* Right Side - Project Details (Hidden on md and sm, visible on lg+) */}
        <div className="hidden lg:block lg:col-span-5">
          <RightSideProjectDetails />
        </div>
      </div>

      {/* Mobile/Tablet Sidebar */}
      <RightSideProjectDetailsSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
    </div>
  );
};

export default ProjectOverviewPage;
