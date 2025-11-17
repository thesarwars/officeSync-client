"use client";
import React, { useState } from "react";

// import AllEmailsComponent from "./AllEmailsComponent";
// import AllNotesComponent from "./AllNotesComponent";
// import AllMediaComponent from "./AllMediaComponent";
// import AllMeetingsComponent from "./AllMeetingsComponent";
// import AllExternalComponent from "./AllExternalComponent";
import DollarSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Dollar";
import MessageSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Message";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";
import OverviewSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Overview";
import RightSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Right";
import ClockSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Clock";
import AllTaskActivitiesComponent from "./AllTaskActivities/AllTaskActivitiesComponent";

const LeftSideTaskActivityFeed = () => {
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
      <div className="p-6 border-b border-gray-200 shrink-0">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-xl font-semibold">Activity Feed (2)</h2>
          <div className="flex items-center gap-2">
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
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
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
      <div className="flex-1 overflow-hidden">
        {activeTab === "all" && <AllTaskActivitiesComponent />}
        {/* {activeTab === "emails" && <AllEmailsComponent />}
        {activeTab === "notes" && <AllNotesComponent />}
        {activeTab === "media" && <AllMediaComponent />}
        {activeTab === "meetings" && <AllMeetingsComponent />}
        {activeTab === "external" && <AllExternalComponent />} */}
      </div>
    </div>
  );
};

export default LeftSideTaskActivityFeed;
