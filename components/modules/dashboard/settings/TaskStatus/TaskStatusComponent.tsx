"use client";
import React from "react";
import StatusReusableComponent from "@/components/shared/StatusReusableComponent";
import { Status } from "@/components/shared/status/types";
import { 
    useGetTaskStatusesQuery, 
    useCreateTaskStatusMutation, 
    useUpdateTaskStatusesMutation, 
    useDeleteTaskStatusMutation 
} from "@/lib/api/settingsApi";
import { toast } from "sonner";

const TaskStatusComponent: React.FC = () => {
    const { data: response, isLoading, isError, refetch } = useGetTaskStatusesQuery(undefined);
    const [createTaskStatus, { isLoading: isCreateLoading }] = useCreateTaskStatusMutation();
    const [updateTaskStatus, { isLoading: isUpdateLoading }] = useUpdateTaskStatusesMutation();
    const [deleteTaskStatus, { isLoading: isDeleteLoading }] = useDeleteTaskStatusMutation();

    const handleCreate = async (status: Partial<Status>) => {
        try {
            await createTaskStatus(status).unwrap();
            toast.success("Task status created successfully");
        } catch (error) {
            toast.error("Failed to create task status");
            console.error(error);
        }
    };

    const handleUpdate = async (status: Status) => {
        try {
            await updateTaskStatus(status).unwrap();
            toast.success("Task status updated successfully");
        } catch (error) {
            toast.error("Failed to update task status");
            console.error(error);
        }
    };

    const handleDelete = async (id: string | number) => {
        try {
            await deleteTaskStatus(id).unwrap();
            toast.success("Task status deleted successfully");
        } catch (error) {
            toast.error("Failed to delete task status");
            console.error(error);
        }
    };

    const handleReorder = async (reorderedStatuses: Status[]) => {
        try {
            const changedStatuses = reorderedStatuses.filter((s, index) => {
                const original = initialTaskStatuses.find((orig: Status) => orig.id === s.id);
                return original && original.order !== index + 1;
            });

            if (changedStatuses.length === 0) return;

            const promises = changedStatuses.map((s) => {
                const newOrder = reorderedStatuses.findIndex(item => item.id === s.id) + 1;
                return updateTaskStatus({ id: s.id, order: newOrder }).unwrap();
            });
            await Promise.all(promises);
            await refetch(); // Ensure initialStatuses is updated before UI unlock
            toast.success("Task statuses reordered successfully");
        } catch (error) {
            toast.error("Sync failed. Re-fetching latest data...");
            console.error(error);
            throw error; // Re-throw to trigger rollback in StatusReusableComponent
        }
    };

    const initialTaskStatuses = response?.data || [];

    return (
        <StatusReusableComponent
            title="Task Status"
            initialStatuses={initialTaskStatuses}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            onReorder={handleReorder}
            isLoading={isLoading}
            isError={isError}
            isCreateLoading={isCreateLoading}
            isUpdateLoading={isUpdateLoading}
            isDeleteLoading={isDeleteLoading}
            emptyMessage="No task statuses found"
            refetch={refetch}
        />
    );
};

export default TaskStatusComponent;
