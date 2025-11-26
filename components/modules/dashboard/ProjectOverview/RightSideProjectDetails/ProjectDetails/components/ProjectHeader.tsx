import React, { useState } from "react";
import Image from "next/image";
import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png";
import RichTextEditorModal from "./RichTextEditorModal";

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
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSave = (content: string) => {
    onUpdate("shortDescription", content);
  };

  return (
    <>
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 flex items-center justify-center border border-gray-200 rounded-lg p-2">
          <Image src={project1} alt="" width={22} height={22} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{name}</h3>

          <button
            onClick={handleOpenModal}
            className="text-sm text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
          >
            {shortDescription || "Add a short Summary"}
          </button>
        </div>
      </div>

      <RichTextEditorModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        initialContent={shortDescription}
        title="Edit Summary"
        placeholder="Add a short Summary"
      />
    </>
  );
};

export default ProjectHeader;
