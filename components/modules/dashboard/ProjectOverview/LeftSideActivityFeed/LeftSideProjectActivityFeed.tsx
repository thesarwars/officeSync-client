"use client";
import React, { useState } from "react";
import { useParams } from "next/navigation";

import { useRole } from "@/hooks/useRole";
import AllActivitiesComponent from "./AllActivitiesComponent";
import ProjectUpdatesComponent from "../../commonComponent/CommonTabs/ProjectUpdatesComponent";
import AllEmailsComponent from "../../commonComponent/CommonTabs/AllEmailsComponent";
import AllNotesComponent from "../../commonComponent/CommonTabs/AllNotesComponent";
import AllMediaComponent from "../../commonComponent/CommonTabs/AllMediaComponent";
import AllMeetingsComponent from "../../commonComponent/CommonTabs/AllMeetingsComponent";
import AllExternalComponent from "../../commonComponent/CommonTabs/AllExternalComponent";
import ProjectActivityFeedHeader from "./ProjectActivityFeedHeader";

const LeftSideActivityFeed = () => {
  // console.log("LeftSideActivityFeed rendered")
  const [activeTab, setActiveTab] = useState("all");
  const params = useParams();
  const projectId = params?.id as string;
  // Guests cannot see emails (EPIC-02) — hide the tab entirely, not just 403 on click.
  const { isGuest } = useRole();

  const tabs = [
    { id: "all", label: "All Activities" },
    { id: "emails", label: "Emails" },
    { id: "updates", label: "Updates" },
    { id: "notes", label: "Notes" },
    { id: "media", label: "Media" },
    { id: "meetings", label: "Meetings" },
    { id: "external", label: "External" },
  ].filter((tab) => !(isGuest && tab.id === "emails"));

  return (
    <div className="bg-white rounded-lg shadow-sm w-full h-full flex flex-col">
      {/* Header */}
      <div className="sm:p-6 p-3 shrink-0">
        <ProjectActivityFeedHeader projectId={projectId} />

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto flex-nowrap">
          {tabs.map((tab) => (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={`px-3 sm:px-4 py-1 rounded-lg md:text-sm text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === tab?.id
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
        {activeTab === "all" && <AllActivitiesComponent />}
        {activeTab === "emails" && (
          <AllEmailsComponent entityId={projectId} entityType="project" />
        )}
        {activeTab === "updates" && (
          <ProjectUpdatesComponent entityId={projectId} entityType="project" />
        )}
       
        {activeTab === "notes" && (
          <AllNotesComponent entityId={projectId} entityType="project" />
        )}
        {activeTab === "media" && (
          <AllMediaComponent entityId={projectId} entityType="project" />
        )}
        {activeTab === "meetings" && (
          <AllMeetingsComponent entityId={projectId} entityType="project" />
        )}
        {activeTab === "external" && (
          <AllExternalComponent entityId={projectId} entityType="project" />
        )}
      </div>
    </div>
  );
};

export default LeftSideActivityFeed;
