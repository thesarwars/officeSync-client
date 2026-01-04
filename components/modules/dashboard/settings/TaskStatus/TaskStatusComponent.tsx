"use client";
import React from "react";
import StatusReusableComponent from "@/components/shared/StatusReusableComponent";
import { Status } from "@/components/shared/status/types";
import { useGetTaskStatusesQuery, useUpdateTaskStatusesOrderMutation } from "@/lib/api/settingsApi";
import { toast } from "sonner";

const TaskStatusComponent: React.FC = () => {
  const { data: response, isLoading, isError } = useGetTaskStatusesQuery({});
  const [updateOrder] = useUpdateTaskStatusesOrderMutation();

  const handleSave = async (statuses: Status[], deletedIds: (string | number)[]) => {
    try {
      await updateOrder(statuses).unwrap();
      toast.success("Task statuses updated successfully");
      if (deletedIds.length > 0) {
        console.log("Deleting task status IDs:", deletedIds);
        // Note: The API for deletion might be separate, but the request only asked to call order update.
      }
    } catch (error) {
      toast.error("Failed to update task statuses");
      console.error(error);
    }
  };

  const initialTaskStatuses = response?.data || [];

  return (
    <StatusReusableComponent
      title="Task Status"
      initialStatuses={initialTaskStatuses}
      onSave={handleSave}
      isLoading={isLoading}
      isError={isError}
      emptyMessage="No task statuses found"
    />
  );
};

export default TaskStatusComponent;
