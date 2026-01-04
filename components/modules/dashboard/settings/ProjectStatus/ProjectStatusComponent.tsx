
"use client";
import { Status } from "@/components/shared/status/types";
import StatusReusableComponent from "@/components/shared/StatusReusableComponent";

import { useGetProjectStatusesQuery, useUpdateProjectStatusesOrderMutation } from "@/lib/api/settingsApi";
import { toast } from "sonner";

const ProjectStatusComponent: React.FC = () => {
    const { data: response, isLoading, isError } = useGetProjectStatusesQuery({});
    const [updateOrder] = useUpdateProjectStatusesOrderMutation();

    const handleSave = async (statuses: Status[], deletedIds: (string | number)[]) => {
        try {
            await updateOrder(statuses).unwrap();
            toast.success("Project statuses updated successfully");
            if (deletedIds.length > 0) {
                console.log("Deleting project status IDs:", deletedIds);
            }
        } catch (error) {
            toast.error("Failed to update project statuses");
            console.error(error);
        }
    };

    const initialProjectStatuses = response?.data || [];

    return (
        <StatusReusableComponent
            title="Project Status"
            initialStatuses={initialProjectStatuses}
            onSave={handleSave}
            isLoading={isLoading}
            isError={isError}
            emptyMessage="No project statuses found"
        />
    );
};

export default ProjectStatusComponent;