"use client";
import React, { useState } from "react";
import { useParams } from "next/navigation";

import AllActivitiesComponent from "./AllActivitiesComponent";
import DollarSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Dollar";
import MessageSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Message";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";
import OverviewSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Overview";
import RightSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Right";
import ClockSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Clock";
import AllEmailsComponent from "../../commonComponent/CommonTabs/AllEmailsComponent";
import AllNotesComponent from "../../commonComponent/CommonTabs/AllNotesComponent";
import AllMediaComponent from "../../commonComponent/CommonTabs/AllMediaComponent";
import AllMeetingsComponent from "../../commonComponent/CommonTabs/AllMeetingsComponent";
import AllExternalComponent from "../../commonComponent/CommonTabs/AllExternalComponent";

const LeftSideActivityFeed = () => {
  const [activeTab, setActiveTab] = useState("all");
  const params = useParams();
  const projectId = params?.id as string;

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
      <div className="sm:p-6 p-3 shrink-0">
        <div className="flex items-center gap-4 mb-4 flex-wrap">
          <h2 className="text-xl font-semibold">Activity Feed </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <button className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
              <OfficeBagSVGComponent />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
              <OverviewSVGComponent />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
              <DollarSVGComponent />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
              <ClockSVGComponent />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
              <RightSVGComponent />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
              <MessageSVGComponent />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto flex-nowrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 sm:px-4 py-1 rounded-lg md:text-sm text-xs font-medium transition-colors whitespace-nowrap ${activeTab === tab.id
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
        {activeTab === "all" && <AllActivitiesComponent  />}
        {activeTab === "emails" && (
          <AllEmailsComponent entityId={projectId} entityType="project" />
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
