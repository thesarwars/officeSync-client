"use client";
import React from "react";
import StatusReusableComponent from "@/components/shared/StatusReusableComponent";
import { Status, IconOption } from "@/components/shared/status/types";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";



const iconOptions: IconOption[] = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

import { useGetProjectUpdateTypesQuery, useUpdateProjectUpdateTypeMutation } from "@/lib/api/settingsApi";
import { toast } from "sonner";

const ProjectUpdatesComponent: React.FC = () => {
  const { data: response, isLoading, isError } = useGetProjectUpdateTypesQuery({});
  const [updateUpdateType] = useUpdateProjectUpdateTypeMutation();

  const handleSave = async (statuses: Status[], deletedIds: (string | number)[]) => {
    try {
     
      
      const updatePromises = statuses?.map(s => 
        updateUpdateType(s).unwrap()
      );
      
      await Promise.all(updatePromises);
      toast.success("Project update types updated successfully");
      
      if (deletedIds.length > 0) {
        console.log("Deleting project update type IDs:", deletedIds);
      }
    } catch (error) {
      toast.error("Failed to update project update types");
      console.error(error);
    }
  };

  const initialProjectUpdates = response?.data || [];

  return (
    <StatusReusableComponent
      title="Project Update"
      initialStatuses={initialProjectUpdates}
      onSave={handleSave}
      type="icon"
      iconOptions={iconOptions}
      isLoading={isLoading}
      isError={isError}
      emptyMessage="No project update types found"
    />
  );
};

export default ProjectUpdatesComponent;
