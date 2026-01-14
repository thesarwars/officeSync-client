/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from "react";
import { FaCaretRight, FaCaretDown } from "react-icons/fa6";
import AssigneesComponent from "./AssigneesComponent";



interface AssigneesSectionProps {

  assignees: any[];
}

const AssigneesSection: React.FC<AssigneesSectionProps> = ({ assignees }) => {
  const [isOpen, setIsOpen] = useState(false);
  const assigneesCount = assignees?.length || 0;

  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center gap-3 hover:bg-gray-50"
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900">Assignees</span>
          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
            {assigneesCount}
          </span>
        </div>
        {isOpen ? <FaCaretDown /> : <FaCaretRight />}
      </button>
      {isOpen && <AssigneesComponent assignees={assignees || []} />}
    </div>
  );
};

export default AssigneesSection;
