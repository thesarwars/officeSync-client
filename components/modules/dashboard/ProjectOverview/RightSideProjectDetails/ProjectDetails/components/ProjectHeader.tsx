import React, { useState, useMemo,  useCallback } from "react";
import { FiCheck, FiX } from "react-icons/fi";

import SafeHtml from "@/components/shared/SafeHtml";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import LibraryIconModal from "@/components/shared/Icons/LibraryIconModal";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";
import RichTextEditorModal from "@/components/shared/DetailsOverview/RichTextEditorModal";

interface ProjectHeaderProps {
  name: string;
  shortSummary: string;
  icon?: string | null;
  onUpdate: (field: string, value: string) => void | Promise<unknown>;
}

const ProjectHeader = ({
  name,
  shortSummary,
  icon,
  onUpdate,
}: ProjectHeaderProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isIconModalOpen, setIsIconModalOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
const [prevName, setPrevName] = useState(name);
const [nameText, setNameText] = useState(name);

if (name !== prevName) {
  setPrevName(name);
  setNameText(name);
}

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

const handleSave = useCallback((content: string) => {
  return onUpdate("shortSummary", content);
}, [onUpdate]);

const handleNameSave = useCallback(() => {
  if (nameText.trim() === "") {
    setNameText(name);
    setIsEditingName(false);
    return;
  }
  onUpdate("name", nameText);
  setIsEditingName(false);
}, [name, nameText, onUpdate]);

  const handleNameCancel = () => {
    setNameText(name);
    setIsEditingName(false);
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
          {isEditingName ? (
            <div className="flex items-center gap-2 w-full mb-1">
              <input
                type="text"
                value={nameText}
                onChange={(e) => setNameText(e.target.value)}
                className="text-lg font-semibold text-gray-900 border-b border-blue-600 outline-none flex-1 py-0 px-0 h-7"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleNameSave();
                  if (e.key === "Escape") handleNameCancel();
                }}
              />
              <div className="flex items-center gap-1">
                <button
                  onClick={handleNameSave}
                  className="p-1 rounded-full hover:bg-green-50 transition-colors"
                  title="Save Name"
                >
                  <FiCheck className="w-4 h-4 text-green-600" />
                </button>
                <button
                  onClick={handleNameCancel}
                  className="p-1 rounded-full hover:bg-red-50 transition-colors"
                  title="Cancel"
                >
                  <FiX className="w-4 h-4 text-red-600" />
                </button>
              </div>
            </div>
          ) : (
            <h3 
              className="font-semibold text-gray-900 transition-colors cursor-pointer hover:text-gray-700"
              onClick={() => setIsEditingName(true)}
            >
              <div className="flex items-center gap-2">
                {name}
              </div>
            </h3>
          )}

          <button
            onClick={handleOpenModal}
            className="text-sm text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
          >
            <div className="line-clamp-1 max-h-6 overflow-hidden">
                {!isHtmlEmpty(shortSummary) ? (
                  <SafeHtml html={shortSummary} />
                ) : (
                  "Add a short Summary"
                )}
            </div>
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
