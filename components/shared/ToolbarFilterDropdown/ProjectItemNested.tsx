import React from "react";
import { IoCheckmark } from "react-icons/io5";
import { useGetLibraryIcon } from "@/hooks/useIcon";
import { Project } from "@/types/projects/Projects";

interface ProjectItemNestedProps {
  project: Project;
  isSelected: boolean;
  onSelect: () => void;
}

const ProjectItemNested = ({ project, isSelected, onSelect }: ProjectItemNestedProps) => {
  const ProjectIcon = useGetLibraryIcon(project?.icon);

  return (
    <button
      onClick={onSelect}
      className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 transition-colors ${
        isSelected ? "text-blue-600 font-medium bg-blue-50/50" : "text-gray-700"
      }`}
    >
      <div className="w-5 h-5 flex items-center justify-center shrink-0">
        {ProjectIcon ? (
          React.createElement(ProjectIcon, { 
            className: `w-4 h-4 ${isSelected ? "text-blue-600" : "text-gray-400"}` 
          })
        ) : (
          <div className="w-4 h-4 bg-gray-100 rounded" />
        )}
      </div>
      <span className="truncate flex-1">{project.name}</span>
      {isSelected && <IoCheckmark className="w-4 h-4" />}
    </button>
  );
};

export default React.memo(ProjectItemNested);
