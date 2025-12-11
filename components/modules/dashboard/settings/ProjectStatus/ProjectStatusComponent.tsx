
"use client";
import { Status } from "@/components/shared/status/types";
import StatusReusableComponent from "@/components/shared/StatusReusableComponent";

const initialProjectStatuses: Status[] = [
    { id: 1, name: "Brainstorm", color: "bg-purple-500", order: 1 },
    { id: 2, name: "To-do", color: "bg-lime-500", order: 2 },
    { id: 3, name: "In Progress", color: "bg-yellow-500", order: 3 },
    { id: 4, name: "In-check", color: "bg-fuchsia-500", order: 4 },
    { id: 5, name: "Done", color: "bg-green-500", order: 5 },
    { id: 6, name: "On-hold", color: "bg-red-500", order: 6 },
];

const ProjectStatusComponent: React.FC = () => {
    const handleSave = (statuses: Status[], deletedIds: number[]) => {
        console.log("Saving project statuses:", statuses);
        if (deletedIds.length > 0) {
            console.log("Deleting project status IDs:", deletedIds);
        }
    };

    return (
        <StatusReusableComponent
            title="Project Status"
            initialStatuses={initialProjectStatuses}
            onSave={handleSave}
        />
    );
};

export default ProjectStatusComponent;