"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaAngleRight } from "react-icons/fa6";
import OverviewSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Overview";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
import LeftSideTaskActivityFeed from "@/components/modules/dashboard/taskOverview/LeftSideTaskActivityFeed/LeftSideTaskActivityFeed";
import RightSideTaskDetails from "@/components/modules/dashboard/taskOverview/RightSideTaskDetails/RightSideTaskDetails";
import RightSideTaskDetailsSidebar from "@/components/modules/dashboard/taskOverview/RightSideTaskDetails/RightSideTaskDetailsSidebar";
import SideBarTogglingSVGComponent from "@/public/assets/dashboard-svg/SideBarToggling";
import { useGetTaskByIdQuery } from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useTaskSubscription } from "@/hooks/useTaskSubscription";

const TaskOverviewPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const params = useParams();
  const taskId = params?.id as string;

  // Fetch task data
  const { data: task, isLoading, error } = useGetTaskByIdQuery(taskId);

  // Subscribe to real-time task updates
  useTaskSubscription(taskId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Task Not Found</h2>
          <p className="text-gray-600 mb-4">
            {error ? "Failed to load task data. Please try again." : "The task you're looking for doesn't exist."}
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 px-4 sm:px-6 pt-24 md:pt-6 lg:pt-0 flex flex-col h-[calc(100vh-80px)]">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between pb-5">
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-hide">
          <div className="text-gray-500 flex items-center gap-1 sm:gap-2 whitespace-nowrap text-xs sm:text-sm md:text-base">
            <Link  href={`/tasks/list?parentTaskId=${task?.id}`} className="flex items-center gap-1 sm:gap-2 hover:text-blue-600 transition-colors">
               <TaskSVGComponent className="w-3 h-3 sm:w-4 sm:h-4" />
               Tasks
            </Link> 
            <FaAngleRight className="text-xs sm:text-sm" />

            {task?.parentTask && (
              <>
                <Link href={`/task/${task.parentTask.id}`} className="hover:text-blue-600 transition-colors">
                  {task.parentTask.name}
                </Link>
                <FaAngleRight className="text-xs sm:text-sm" />
              </>
            )}
          </div>
          <div className="flex text-gray-950 items-center gap-1 font-medium whitespace-nowrap text-xs sm:text-sm md:text-base">
            <p className="line-clamp-1">{task?.name}</p>
          </div>
          <div className="flex text-gray-950 bg-gray-100 rounded-lg px-1.5 sm:px-2 py-0.5 sm:py-1 items-center gap-1 whitespace-nowrap text-xs sm:text-sm md:text-base">
            <OverviewSVGComponent className="w-3 h-3 sm:w-4 sm:h-4" />
            <Link 
              href={`/project/${task?.project?.id}`} 
              className="hover:text-blue-500 transition-colors cursor-pointer"
            >
              Overview
            </Link>
          </div>
        </div>

        {/* Sidebar Toggle Button - Visible only on md and sm screens */}
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="md:block lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors ml-2 shrink-0"
          aria-label="Toggle task details"
        >
          <SideBarTogglingSVGComponent color="#09090B" />
        </button>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 overflow-hidden">
        {/* Left Side - Activity Feed with horizontal scroll */}
        <div className="lg:col-span-7 overflow-x-auto overflow-y-auto">
          <div className="min-w-[320px] h-full">
            <LeftSideTaskActivityFeed task={task} />
          </div>
        </div>

        {/* Right Side - Task Details (Hidden on md and sm, visible on lg+) */}
        <div className="hidden lg:block lg:col-span-5 h-full overflow-hidden">
          <RightSideTaskDetails task={task} />
        </div>
      </div>

      {/* Mobile/Tablet Sidebar */}
      <RightSideTaskDetailsSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        task={task}
      />
    </div>
  );
};

export default TaskOverviewPage;
