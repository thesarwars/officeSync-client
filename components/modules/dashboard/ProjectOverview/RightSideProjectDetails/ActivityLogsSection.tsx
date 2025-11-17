import React, { useState } from "react";
import { FaCaretRight, FaCaretDown } from "react-icons/fa6";
import ActivityLogsComponent from "./ActivityLogsComponent";

const ActivityLogsSection = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center gap-3 hover:bg-gray-50"
      >
        <span className="font-semibold text-gray-900">Activity logs</span>
        {isOpen ? <FaCaretDown /> : <FaCaretRight />}
      </button>
      {isOpen && <ActivityLogsComponent />}
    </div>
  );
};

export default ActivityLogsSection;
