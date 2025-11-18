"use client";
import React from "react";
import StatusReusableComponent, { Status } from "@/components/shared/StatusReusableComponent";

const initialProjectStatuses: Status[] = [
  { id: 1, name: "Planning", color: "bg-blue-500", order: 1 },
  { id: 2, name: "Active", color: "bg-green-500", order: 2 },
  { id: 3, name: "On Hold", color: "bg-yellow-500", order: 3 },
  { id: 4, name: "Review", color: "bg-purple-500", order: 4 },
  { id: 5, name: "Completed", color: "bg-gray-500", order: 5 },
  { id: 6, name: "Cancelled", color: "bg-red-500", order: 6 },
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
