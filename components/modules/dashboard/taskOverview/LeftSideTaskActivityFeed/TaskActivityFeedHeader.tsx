"use client";
import React, { useState } from "react";
import { useGetTaskLabelsQuery } from "@/lib/api/settingsApi";
import { 
  useGetActiveTaskLabelsQuery, 
  useToggleTaskLabelMutation 
} from "@/lib/api/tasksApi";
import { toast } from "sonner";
import { ProjectLabel } from "@/types/projects/Projects";
import ActivityFeedHeader from "@/components/modules/dashboard/commonComponent/ActivityFeedHeader";

interface TaskActivityFeedHeaderProps {
  taskId: string;
}

const TaskActivityFeedHeader = ({ taskId }: TaskActivityFeedHeaderProps) => {
  const [togglingLabelId, setTogglingLabelId] = useState<string | null>(null);

  // Fetch all available task labels from settings
  const { 
    data: systemLabelsResponse, 
    isLoading: isLoadingSystem, 
    isError: isErrorSystem,
    refetch: refetchSystem
  } = useGetTaskLabelsQuery(undefined);

  // Fetch active labels specifically for this task
  const { 
    data: activeLabelsResponse, 
    isLoading: isLoadingActive,
    isError: isErrorActive,
    refetch: refetchActive
  } = useGetActiveTaskLabelsQuery(taskId);

  const [toggleLabel] = useToggleTaskLabelMutation();

  const systemLabels: ProjectLabel[] = systemLabelsResponse?.data || [];
  const activeLabels: { id: string; label?: ProjectLabel; isActive: boolean }[] = activeLabelsResponse || [];

  const handleToggle = async (labelId: string, labelName: string) => {
    try {
      setTogglingLabelId(labelId);
      const res = await toggleLabel({ taskId, labelId }).unwrap();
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

export default TaskActivityFeedHeader;
