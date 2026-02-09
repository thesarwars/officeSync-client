
import React from "react";
import Image from "next/image";

import { ProjectMember } from "@/types/projects/Projects";

interface AssigneesComponentProps {
  assignees: ProjectMember[];
}

const AssigneesComponent: React.FC<AssigneesComponentProps> = ({ assignees }) => {
  if (!assignees || assignees?.length === 0) {
    return <div className="p-4 text-sm text-gray-500">No assignees</div>;
  }

  return (
    <div className="px-4 pb-4 space-y-2">
      {assignees?.map((member) => (
        <div
          key={member?.id}
          className="flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg px-2"
        >
          <div className="flex items-center gap-3">
            {member?.avatarUrl ? (
              <Image
                src={member?.avatarUrl}
                alt={member?.displayName}
                width={32}
                height={32}
                className="rounded-full"
              />
            ) : (
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600">
                    {member?.displayName?.charAt(0) || "U"}
                </div>
            )}
            <span className="text-sm text-gray-900">{member?.displayName}</span>
          </div>
          <span className="text-sm text-gray-500">{member?.assignedTasksCount}</span>
        </div>
      ))}
    </div>
  );
};

export default AssigneesComponent;
