import React from "react";
import Image from "next/image";
import { FaAngleRight } from "react-icons/fa6";
import OverviewSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Overview";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png";
import LeftSideActivityFeed from "@/components/modules/dashboard/ProjectOverview/LeftSideActivityFeed/LeftSideActivityFeed";
import RightSideProjectDetails from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/RightSideProjectDetails";

const ProjectOverviewPage = () => {
  return (
    <div className="bg-gray-50 h-screen flex flex-col">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 pb-5">
        <p className="text-gray-500 flex items-center gap-2">
          Projects <FaAngleRight />
        </p>
        <div className="flex text-gray-950 items-center gap-1 font-medium">
          <Image src={project1} alt="Project icon" width={16} height={16} />{" "}
          <p>Project name 1</p>
        </div>
        <div className="flex text-gray-950 bg-gray-100 rounded-lg px-2 py-1 items-center gap-1 ">
          <OverviewSVGComponent />
          <p>Overview</p>
        </div>
        <div className="flex text-gray-950 border rounded-lg border-gray-200 px-2 py-1 items-center gap-1">
          <TaskSVGComponent />
          <p>Tasks</p>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-12 gap-4 flex-1 overflow-hidden">
        {/* Left Side - Activity Feed (8 columns) */}
        <div className="col-span-8 h-full">
          <LeftSideActivityFeed />
        </div>

        {/* Right Side - Project Details (4 columns) */}
        <div className="col-span-4 h-full overflow-y-auto">
          <RightSideProjectDetails />
        </div>
      </div>
    </div>
  );
};

export default ProjectOverviewPage;
