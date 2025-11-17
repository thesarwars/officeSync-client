import React from "react";

import { FaAngleRight } from "react-icons/fa6";
import OverviewSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Overview";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
import LeftSideTaskActivityFeed from "@/components/modules/dashboard/taskOverview/LeftSideTaskActivityFeed/LeftSideTaskActivityFeed";
import RightSideTaskDetails from "@/components/modules/dashboard/taskOverview/RightSideTaskDetails/RightSideTaskDetails";
// import RightSideProjectDetails from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/RightSideProjectDetails";
// import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";

const TaskOverviewPage = () => {
  return (
    <div className="bg-gray-50 h-screen flex flex-col">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 pb-5">
        <div className="text-gray-500 flex items-center gap-2">
          <TaskSVGComponent />
          <p> Projects</p>
          <FaAngleRight />
        </div>
        <div className="flex text-gray-950 items-center gap-1 font-medium">
          <p>2nd task created</p>
        </div>
        <div className="flex text-gray-950 bg-gray-100 rounded-lg px-2 py-1 items-center gap-1 ">
          <OverviewSVGComponent />
          <p>Overview</p>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-12 gap-4 flex-1 overflow-hidden">
        {/* Left Side - Activity Feed (8 columns) */}
        <div className="col-span-8 h-full">
          <LeftSideTaskActivityFeed />
        </div>

        {/* Right Side - Project Details (4 columns) */}
        <div className="col-span-4 h-full overflow-y-auto">
          <RightSideTaskDetails />
        </div>
      </div>
    </div>
  );
};

export default TaskOverviewPage;
