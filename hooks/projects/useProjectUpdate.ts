"use client";
import { useMemo } from "react";
import { useGetProjectUpdatesQuery } from "@/lib/api/projectsApi";
import { ProjectUpdate } from "@/types/projects/Projects";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";

const iconOptions = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

export const useProjectUpdate = (projectId: string) => {
  const { data: updatesData, isLoading, error } = useGetProjectUpdatesQuery(projectId);

  const latestUpdate = useMemo(() => {
    const projectUpdates: ProjectUpdate[] = updatesData || [];
    if (projectUpdates.length === 0) return null;
    return [...projectUpdates].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [updatesData]);

  const StatusIcon = useMemo(() => {
    if (!latestUpdate) return null;
    const option = iconOptions.find(opt => opt.value === latestUpdate.updateType.icon);
    return option ? option.component : null;
  }, [latestUpdate]);

  return {
    latestUpdate,
    StatusIcon,
    isLoading,
    error,
    updates: updatesData || []
  };
};
