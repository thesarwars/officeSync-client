
"use client";
import { Status } from "@/components/shared/status/types";
import StatusReusableComponent from "@/components/shared/StatusReusableComponent";

import { 
    useGetProjectStatusesQuery, 
    useCreateProjectStatusMutation, 
    useUpdateProjectStatusesMutation, 
    useDeleteProjectStatusMutation 
} from "@/lib/api/settingsApi";
import { toast } from "sonner";

const ProjectStatusComponent: React.FC = () => {
    const { data: response, isLoading, isError, refetch } = useGetProjectStatusesQuery(undefined);
    const [createProjectStatus, { isLoading: isCreateLoading }] = useCreateProjectStatusMutation();
    const [updateProjectStatus, { isLoading: isUpdateLoading }] = useUpdateProjectStatusesMutation();
    const [deleteProjectStatus, { isLoading: isDeleteLoading }] = useDeleteProjectStatusMutation();

    const handleCreate = async (status: Partial<Status>) => {
        try {
            await createProjectStatus(status).unwrap();
            toast.success("Project status created successfully");
        } catch (error) {
            toast.error("Failed to create project status");
            console.error(error);
        }
    };

    const handleUpdate = async (status: Status) => {
        try {
            await updateProjectStatus(status).unwrap();
            toast.success("Project status updated successfully");
        } catch (error) {
            toast.error("Failed to update project status");
            console.error(error);
        }
    };

    const handleDelete = async (id: string | number) => {
        try {
            await deleteProjectStatus(id).unwrap();
            toast.success("Project status deleted successfully");
        } catch (error) {
            toast.error("Failed to delete project status");
            console.error(error);
        }
    };

    const handleReorder = async (reorderedStatuses: Status[]) => {
        try {
            const changedStatuses = reorderedStatuses.filter((s, index) => {
                const original = initialProjectStatuses.find((orig: Status) => orig.id === s.id);
                return original && original.order !== index + 1;
            });

            if (changedStatuses.length === 0) return;

            const promises = changedStatuses.map((s) => {
                const newOrder = reorderedStatuses.findIndex(item => item.id === s.id) + 1;
                return updateProjectStatus({ id: s.id, order: newOrder }).unwrap();
            });
            await Promise.all(promises);
            await refetch(); // Ensure initialStatuses is updated before UI unlock
            toast.success("Project statuses reordered successfully");
        } catch (error) {
            toast.error("Sync failed. Re-fetching latest data...");
            console.error(error);
            throw error;
        }
    };

    const initialProjectStatuses = response?.data || [];

    return (
        <StatusReusableComponent
            title="Project Status"
            initialStatuses={initialProjectStatuses}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            onReorder={handleReorder}
            isLoading={isLoading}
            isError={isError}
            isCreateLoading={isCreateLoading}
            isUpdateLoading={isUpdateLoading}
            isDeleteLoading={isDeleteLoading}
            emptyMessage="No project statuses found"
            refetch={refetch}
        />
    );
};

export default ProjectStatusComponent;