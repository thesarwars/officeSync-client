"use client";
import React, { memo } from "react";
import { FaPlus } from "react-icons/fa6";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";

export interface Task {
  id: string;
  name: string;
  status: {
    id: string;
    name: string;
    color: string;
  };
}

interface NoNewTasksCardProps {
  onNewTaskClick: () => void;
  tasks?: Task[];
  isLoading?: boolean;
}

const NoNewTasksCard = memo<NoNewTasksCardProps>(({ 
  onNewTaskClick, 
  tasks = [], 
  isLoading 
}) => {
  // Use status.name !== "Done" to identify active tasks
  const activeTasks = tasks?.filter((task) => task?.status?.name !== "Done");
  const hasActiveTasks = activeTasks?.length > 0;

  if (isLoading) {
    return (
      <div className="p-5 rounded-xl border border-gray-100 bg-white shadow-sm flex items-center gap-4 animate-pulse">
        <div className="w-12 h-12 bg-gray-100 rounded-lg shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-100 rounded w-1/4" />
          <div className="h-3 bg-gray-100 rounded w-3/4" />
        </div>
        <div className="w-24 h-9 bg-gray-100 rounded-lg" />
      </div>
    );
  }

  return (
    <div className={`p-5 rounded-xl border transition-all duration-200 flex items-center gap-4 ${
      hasActiveTasks 
        ? "bg-blue-50/30 border-blue-100 shadow-sm" 
        : "bg-green-50/30 border-green-100 shadow-sm"
    }`}>
      <div className={`w-12 h-12 flex items-center justify-center rounded-lg shrink-0 ${
        hasActiveTasks 
          ? "bg-blue-100 text-blue-600" 
          : "bg-green-100 text-green-600"
      }`}>
        <TaskSVGComponent color="currentColor" />
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className={`font-semibold text-base mb-0.5 ${
          hasActiveTasks ? "text-blue-900" : "text-green-900"
        }`}>
          {hasActiveTasks ? `${activeTasks?.length} Active Tasks` : "No new tasks"}
        </h3>
        <p className={`text-sm truncate ${
          hasActiveTasks ? "text-blue-600/80" : "text-green-600/80"
        }`}>
          {hasActiveTasks 
            ? activeTasks?.slice(0, 3).map(t => t.name).join(", ") + (activeTasks?.length > 3 ? "..." : "")
            : "All tasks are done - You've earned a break!"}
        </p>
      </div>

      <button
        onClick={onNewTaskClick}
        className="sm:px-4 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium flex items-center gap-2 shadow-sm transition-all hover:shadow-md shrink-0 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        <FaPlus className="text-xs" /> <span className="hidden sm:inline">New Task</span>
      </button>
    </div>
  );
});

NoNewTasksCard.displayName = "NoNewTasksCard";

export default NoNewTasksCard;
