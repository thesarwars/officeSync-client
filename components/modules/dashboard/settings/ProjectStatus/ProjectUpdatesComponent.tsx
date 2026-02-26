"use client";
import React from "react";
import StatusReusableComponent from "@/components/shared/StatusReusableComponent";
import { Status, IconOption } from "@/components/shared/status/types";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";



const iconOptions: IconOption[] = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track", color: "#10B981" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk", color: "#EF4444" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track", color: "#F59E0B" },
];

import { 
  useGetProjectUpdateTypesQuery, 
  useCreateProjectUpdateTypeMutation,
  useUpdateProjectUpdateTypeMutation, 
  useDeleteProjectUpdateTypeMutation 
} from "@/lib/api/settingsApi";
import { toast } from "sonner";

const ProjectUpdatesComponent: React.FC = () => {
  const { data: response, isLoading, isError, refetch } = useGetProjectUpdateTypesQuery(undefined);
  const [createUpdateType, { isLoading: isCreateLoading }] = useCreateProjectUpdateTypeMutation();
  const [updateUpdateType, { isLoading: isUpdateLoading }] = useUpdateProjectUpdateTypeMutation();
  const [deleteUpdateType, { isLoading: isDeleteLoading }] = useDeleteProjectUpdateTypeMutation();

  const handleCreate = async (status: Partial<Status>) => {
    try {
      await createUpdateType(status).unwrap();
      toast.success("Project update type created successfully");
    } catch (error) {
      toast.error("Failed to create project update type");
      console.error(error);
    }
  };

  const handleUpdate = async (status: Status) => {
    try {
      await updateUpdateType(status).unwrap();
      toast.success("Project update type updated successfully");
    } catch (error) {
      toast.error("Failed to update project update type");
      console.error(error);
    }
  };

  const handleDelete = async (id: string | number) => {
    try {
      await deleteUpdateType(id).unwrap();
      toast.success("Project update type deleted successfully");
    } catch (error) {
      toast.error("Failed to delete project update type");
      console.error(error);
    }
  };

  const handleReorder = async (reorderedStatuses: Status[]) => {
    try {
      const changedStatuses = reorderedStatuses.filter((s, index) => {
        const original = initialProjectUpdates.find((orig: Status) => orig.id === s.id);
        return original && original.order !== index + 1;
      });

      if (changedStatuses.length === 0) return;

      const promises = changedStatuses.map((s) => {
        const newOrder = reorderedStatuses.findIndex(item => item.id === s.id) + 1;
        return updateUpdateType({ id: s.id, order: newOrder }).unwrap();
      });
      await Promise.all(promises);
      await refetch(); // Ensure initialStatuses is updated before UI unlock
      toast.success("Project update types reordered successfully");
    } catch (error) {
      toast.error("Sync failed. Re-fetching latest data...");
      console.error(error);
      throw error;
    }
  };

  const initialProjectUpdates = response?.data || [];

  return (
    <StatusReusableComponent
      title="Project Update"
      initialStatuses={initialProjectUpdates}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onReorder={handleReorder}
      type="icon"
      iconOptions={iconOptions}
      isLoading={isLoading}
      isError={isError}
      isCreateLoading={isCreateLoading}
      isUpdateLoading={isUpdateLoading}
      isDeleteLoading={isDeleteLoading}
      emptyMessage="No project update types found"
      refetch={refetch}
    />
  );
};

export default ProjectUpdatesComponent;
