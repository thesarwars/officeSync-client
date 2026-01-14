"use client";
import React, { useState } from "react";

import DollarSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Dollar";
import MessageSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Message";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";
import OverviewSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Overview";
import RightSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Right";
import ClockSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Clock";
import AllTaskActivitiesComponent from "./AllTaskActivities/AllTaskActivitiesComponent";
import { Task } from "@/types/tasks/Tasks";
import AllEmailsComponent from "../../commonComponent/CommonTabs/AllEmailsComponent";
import AllNotesComponent from "../../commonComponent/CommonTabs/AllNotesComponent";
import AllMediaComponent from "../../commonComponent/CommonTabs/AllMediaComponent";
import AllMeetingsComponent from "../../commonComponent/CommonTabs/AllMeetingsComponent";
import AllExternalComponent from "../../commonComponent/CommonTabs/AllExternalComponent";

interface LeftSideTaskActivityFeedProps {
  task: Task;
}

const LeftSideTaskActivityFeed: React.FC<LeftSideTaskActivityFeedProps> = ({ task }) => {
  const [activeTab, setActiveTab] = useState("all");

  const tabs = [
    { id: "all", label: "All Activities" },
    { id: "emails", label: "Emails" },
    { id: "notes", label: "Notes" },
    { id: "media", label: "Media" },
    { id: "meetings", label: "Meetings" },
    { id: "external", label: "External" },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm w-full h-full flex flex-col">
      {/* Header */}
      <div className="p-3 sm:p-4 md:p-6 shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4">
          <h2 className="text-base sm:text-lg md:text-xl font-semibold whitespace-nowrap">
            Activity Feed 
          </h2>
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide">
            <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full border border-gray-200 shrink-0">
              <OfficeBagSVGComponent className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full border border-gray-200 shrink-0">
              <OverviewSVGComponent className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full border border-gray-200 shrink-0">
              <DollarSVGComponent className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full border border-gray-200 shrink-0">
              <ClockSVGComponent className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full border border-gray-200 shrink-0">
              <RightSVGComponent className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full border border-gray-200 shrink-0">
              <MessageSVGComponent className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 sm:px-4 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${activeTab === tab.id
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {activeTab === "all" && <AllTaskActivitiesComponent task={task} />}
        {activeTab === "emails" && (
          <AllEmailsComponent entityId={task.id} entityType="task" />
        )}
        {activeTab === "notes" && (
          <AllNotesComponent entityId={task.id} entityType="task" />
        )}
        {activeTab === "media" && (
          <AllMediaComponent entityId={task.id} entityType="task" />
        )}
        {activeTab === "meetings" && (
          <AllMeetingsComponent entityId={task.id} entityType="task" />
        )}
        {activeTab === "external" && (
          <AllExternalComponent entityId={task.id} entityType="task" />
        )}
      </div>
    </div>
  );
};

export default LeftSideTaskActivityFeed;

