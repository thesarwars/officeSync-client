import React, { useState } from "react";
import { FaCaretRight, FaCaretDown } from "react-icons/fa6";
import ProjectDetailsComponent from "./ProjectDetailsComponent";
import { Project } from "@/types/projects/Projects";

interface ProjectDetailsSectionProps {
  project: Project;
}

const ProjectDetailsSection: React.FC<ProjectDetailsSectionProps> = ({ project }) => {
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
      {isOpen && <ProjectDetailsComponent project={project} />}
    </div>
  );
};

export default ProjectDetailsSection;
