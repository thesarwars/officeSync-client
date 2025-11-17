import React, { useState } from "react";
import { FaCaretRight, FaCaretDown } from "react-icons/fa6";
import ResourcesComponent from "./ResourcesComponent";

const ResourcesSection = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center gap-3 hover:bg-gray-50"
      >
        <span className="font-semibold text-gray-900">Resources</span>
        {isOpen ? <FaCaretDown /> : <FaCaretRight />}
      </button>
      {isOpen && <ResourcesComponent />}
    </div>
  );
};

export default ResourcesSection;
