"use client";
import React, { useState } from "react";
import { useGetProjectLabelsQuery  } from "@/lib/api/settingsApi";
import { 
  useGetActiveProjectLabelsQuery, 
  useToggleProjectLabelMutation 
} from "@/lib/api/projectsApi";
import { toast } from "sonner";
import { ProjectLabel } from "@/types/projects/Projects";
import ActivityFeedHeader from "../../commonComponent/ActivityFeedHeader";


interface ActivityFeedHeaderProps {
  projectId: string;
}

interface ActiveLabel {
  id: string;
  projectId: string;
  label: ProjectLabel;
  isActive: boolean;
}

const ProjectActivityFeedHeader = ({ projectId }: ActivityFeedHeaderProps) => {
  // console.log("ProjectActivityFeedHeader rendered")
  const [togglingLabelId, setTogglingLabelId] = useState<string | null>(null);

  // Fetch all available project labels from settings
  const { 
    data: systemLabelsResponse, 
    isLoading: isLoadingSystem, 
    isError: isErrorSystem,
    refetch: refetchSystem
  } = useGetProjectLabelsQuery(undefined);

  // console.log("label response from Project activity header", systemLabelsResponse);
  // Fetch active labels specifically for this project
  const { 
    data: activeLabelsResponse, 
    isLoading: isLoadingActive,
    isError: isErrorActive,
    refetch: refetchActive
  } = useGetActiveProjectLabelsQuery(projectId);

  const [toggleLabel] = useToggleProjectLabelMutation();

  const systemLabels: ProjectLabel[] = systemLabelsResponse?.data || [];
  const activeLabels: ActiveLabel[] = activeLabelsResponse || [];

  const handleToggle = async (labelId: string, labelName: string) => {
    try {
      setTogglingLabelId(labelId);
      const res = await toggleLabel({ projectId, labelId }).unwrap();
      if (res?.success) {
        toast.success(`Label "${labelName}" toggled successfully`);
      }
    } catch (error) {
      toast.error(`Failed to toggle label "${labelName}"`);
      console.error(error);
    } finally {
      setTogglingLabelId(null);
    }
  };

  return (
    <ActivityFeedHeader
      title="Activity Feed"
      systemLabels={systemLabels}
      activeLabels={activeLabels}
      onToggle={handleToggle}
      isLoading={isLoadingSystem || isLoadingActive}
      isError={isErrorSystem || isErrorActive}
      refetch={() => { refetchSystem(); refetchActive(); }}
      togglingLabelId={togglingLabelId}
    />
  );
};

export default ProjectActivityFeedHeader;
