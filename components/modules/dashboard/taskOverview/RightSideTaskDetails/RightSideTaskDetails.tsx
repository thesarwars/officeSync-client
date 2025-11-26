"use client";
import React from "react";
import EmailSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Email";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
import EventCalendarSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/EventCalendar";
import NoteSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Note";
import TaskDetailsSection from "./TaskDetailsSection";
import ResourcesSection from "../../ProjectOverview/RightSideProjectDetails/ResourcesSection";
import AssigneesSection from "../../ProjectOverview/RightSideProjectDetails/AssigneesSection";
import ActivityLogsSection from "../../ProjectOverview/RightSideProjectDetails/ActivityLogsSection";

const RightSideTaskDetails = () => {
  return (
    <>
      <div className="bg-white rounded-lg shadow-sm h-full">
        {/* Quick Actions */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3.5">
            <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg">
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <EmailSVGComponent />
              </span>
              <span className="text-sm text-gray-900">Email</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg">
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <TaskSVGComponent />
              </span>
              <span className="text-sm text-gray-900">Task</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg">
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <EventCalendarSVGComponent />
              </span>
              <span className="text-sm text-gray-900">Event</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg">
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <NoteSVGComponent />
              </span>
              <span className="text-sm text-gray-900">Note</span>
            </button>
          </div>
        </div>

        {/* Collapsible Sections */}
        <div className="pb-8">
          <TaskDetailsSection />
          <ResourcesSection />
          <AssigneesSection />
          <ActivityLogsSection />
        </div>
      </div>
    </>
  );
};

export default RightSideTaskDetails;
