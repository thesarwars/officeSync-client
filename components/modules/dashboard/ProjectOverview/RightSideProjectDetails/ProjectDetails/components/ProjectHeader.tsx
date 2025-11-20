import React, { useState } from "react";
import Image from "next/image";
import { FaCheck, FaXmark } from "react-icons/fa6";
import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png";

interface ProjectHeaderProps {
  name: string;
  shortDescription: string;
  onUpdate: (field: string, value: string) => void;
}

const ProjectHeader: React.FC<ProjectHeaderProps> = ({
  name,
  shortDescription,
  onUpdate,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState("");

  const startEditing = () => {
    setIsEditing(true);
    setTempValue(shortDescription);
  };

  const saveEditing = () => {
    onUpdate("shortDescription", tempValue);
    setIsEditing(false);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setTempValue("");
  };

  return (
    <div className="flex items-start gap-3">
      <div className="w-12 h-12 flex items-center justify-center border border-gray-200 rounded-lg p-2">
        <Image src={project1} alt="" width={22} height={22} />
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-gray-900">{name}</h3>
        
        {isEditing ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              className="flex-1 border-b border-gray-200 focus:border-blue-500 focus:outline-none py-1 text-sm"
              autoFocus
            />
            <button
              onClick={saveEditing}
              className="text-green-600 hover:text-green-800"
            >
              <FaCheck size={14} />
            </button>
            <button
              onClick={cancelEditing}
              className="text-red-600 hover:text-red-800"
            >
              <FaXmark size={14} />
            </button>
          </div>
        ) : (
          <button
            onClick={startEditing}
            className="text-sm text-gray-500 hover:text-gray-700 w-full text-left"
          >
            {shortDescription || "Add a short Summary"}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProjectHeader;
