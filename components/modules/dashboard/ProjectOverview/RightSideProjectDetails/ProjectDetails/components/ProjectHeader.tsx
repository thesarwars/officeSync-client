import React, { useState, useMemo } from "react";
import RichTextEditorModal from "./RichTextEditorModal";
import SafeHtml from "@/components/shared/SafeHtml";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import LibraryIconModal from "@/components/shared/Icons/LibraryIconModal";

interface ProjectHeaderProps {
  name: string;
  shortSummary: string;
  icon?: string | null;
  onUpdate: (field: string, value: string) => void;
}

const ProjectHeader: React.FC<ProjectHeaderProps> = ({
  name,
  shortSummary,
  icon,
  onUpdate,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isIconModalOpen, setIsIconModalOpen] = useState(false);

  const ProjectIcon = useMemo(() => {
     if (!icon) return null;
     return getLibraryIcon(icon);
  }, [icon]);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSave = (content: string) => {
    onUpdate("shortSummary", content);
  };

  return (
    <>
      <div className="flex items-start gap-3">
        <button 
          onClick={() => setIsIconModalOpen(true)}
          className="w-12 h-12 flex items-center justify-center border border-gray-200 rounded-lg p-2 bg-white hover:bg-gray-50 transition-colors"
        >
          {ProjectIcon ? (
             React.createElement(ProjectIcon, { className: "w-6 h-6 text-gray-700" })
          ) : (
             <div className="w-6 h-6 bg-gray-200 rounded" />
          )}
        </button>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{name}</h3>

          <button
            onClick={handleOpenModal}
            className="text-sm text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
          >
            <SafeHtml html={shortSummary || "Add a short Summary"} />
          </button>
        </div>
      </div>

      <RichTextEditorModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        initialContent={shortSummary}
        title="Edit Summary"
        placeholder="Add a short Summary"
      />
      
      <LibraryIconModal
        isOpen={isIconModalOpen}
        onClose={() => setIsIconModalOpen(false)}
        onSelect={(iconName) => {
          onUpdate("icon", iconName);
          setIsIconModalOpen(false);
        }}
        selectedIcon={icon || undefined}
      />
    </>
  );
};

export default ProjectHeader;
