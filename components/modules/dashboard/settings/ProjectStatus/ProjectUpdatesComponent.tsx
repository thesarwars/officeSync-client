"use client";
import React from "react";
import StatusReusableComponent from "@/components/shared/StatusReusableComponent";
import { Status, IconOption } from "@/components/shared/status/types";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";

const initialProjectUpdates: Status[] = [
  { id: 1, name: "On Track", icon: "on-track", order: 1 },
  { id: 2, name: "At Risk", icon: "at-risk", order: 2 },
  { id: 3, name: "Off Track", icon: "off-track", order: 3 },
];

const iconOptions: IconOption[] = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

const ProjectUpdatesComponent: React.FC = () => {
  const handleSave = (statuses: Status[], deletedIds: number[]) => {
    console.log("Saving project statuses:", statuses);
    if (deletedIds.length > 0) {
      console.log("Deleting project status IDs:", deletedIds);
    }
  };

  return (
    <StatusReusableComponent
      title="Project Update"
      initialStatuses={initialProjectUpdates}
      onSave={handleSave}
      type="icon"
      iconOptions={iconOptions}
    />
  );
};

export default ProjectUpdatesComponent;
