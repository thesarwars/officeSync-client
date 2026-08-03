"use client";
import React, { useState } from "react";
import { useRole } from "@/hooks/useRole";
import TaskActivityFeedHeader from "./TaskActivityFeedHeader";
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

const LeftSideTaskActivityFeed = ({ task }: LeftSideTaskActivityFeedProps) => {
  // console.log("REDNERED-LEFT-SIDE-TASK-ACTIVITY-FEED")
  const [activeTab, setActiveTab] = useState("all");
  // Guests cannot see emails (EPIC-02) — hide the tab entirely, not just 403 on click.
  const { isGuest } = useRole();

  const tabs = [
    { id: "all", label: "All Activities" },
    { id: "emails", label: "Emails" },
    { id: "notes", label: "Notes" },
    { id: "media", label: "Media" },
    { id: "meetings", label: "Meetings" },
    { id: "external", label: "External" },
  ].filter((tab) => !(isGuest && tab.id === "emails"));

  return (
    <div className="bg-white rounded-lg shadow-sm w-full h-full flex flex-col">
      {/* Header */}
      <div className="p-3 sm:p-4 md:p-6 shrink-0">
        <TaskActivityFeedHeader taskId={task?.id} />

        {/* Tabs */}
        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide pb-1">
          {tabs?.map((tab) => (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={`px-3 sm:px-4 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${activeTab === tab.id
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              {tab?.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {activeTab === "all" && <AllTaskActivitiesComponent task={task} />}
        {activeTab === "emails" && (
          <AllEmailsComponent entityId={task?.id} entityType="task" />
        )}
        {activeTab === "notes" && (
          <AllNotesComponent entityId={task?.id} entityType="task" />
        )}
        {activeTab === "media" && (
          <AllMediaComponent entityId={task?.id} entityType="task" />
        )}
        {activeTab === "meetings" && (
          <AllMeetingsComponent entityId={task?.id} entityType="task" />
        )}
        {activeTab === "external" && (
          <AllExternalComponent entityId={task?.id} entityType="task" />
        )}
      </div>
    </div>
  );
};

export default LeftSideTaskActivityFeed;
