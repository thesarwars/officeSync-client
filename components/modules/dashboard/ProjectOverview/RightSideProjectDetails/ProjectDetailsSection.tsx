import React, { useState } from "react";
import { FaCaretRight, FaCaretDown } from "react-icons/fa6";
import ProjectDetailsComponent from "./ProjectDetailsComponent";

const ProjectDetailsSection = () => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center gap-3 hover:bg-gray-50"
      >
        <span className="font-semibold text-gray-900">Project Details</span>
        {isOpen ? <FaCaretDown /> : <FaCaretRight />}
      </button>
      {isOpen && <ProjectDetailsComponent />}
    </div>
  );
};

export default ProjectDetailsSection;
