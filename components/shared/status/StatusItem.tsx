import React from "react";
import { LuTrash2, LuPencil } from "react-icons/lu";
import { FaCheck, FaXmark } from "react-icons/fa6";
import { Status, IconOption } from "./types";
import ColorDropdown from "./ColorDropdown";
import IconDropdown from "./IconDropdown";

interface StatusItemProps {
  status: Status;
  isEditing: boolean;
  editingName: string;
  editingColor?: string;
  editingIcon?: string;
  editDropdownOpen: boolean;
  onEdit: (status: Status) => void;
  onDelete: (id: string | number) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onNameChange: (name: string) => void;
  onColorChange?: (color: string) => void;
  onIconChange?: (icon: string) => void;
  onToggleDropdown: () => void;
  type?: "color" | "icon";
  iconOptions?: IconOption[];
  isLoading?: boolean;
}

const StatusItem = ({
  status,
  isEditing,
  editingName,
  editingColor,
  editingIcon,
  editDropdownOpen,
  onEdit,
  onDelete,
  onSaveEdit,
  onCancelEdit,
  onNameChange,
  onColorChange,
  onIconChange,
  onToggleDropdown,
  type = "color",
  iconOptions = [],
  isLoading = false,
}: StatusItemProps) => {
  const renderStatusIndicator = () => {
    if (type === "icon" && status.icon) {
      const iconOption = iconOptions.find((opt) => opt.value === status.icon);
      if (iconOption) {
        const IconComponent = iconOption.component;
        return (
          <div className="w-6 h-6 flex items-center justify-center">
            <IconComponent />
          </div>
        );
      }
    }
    const isHexColor = status.color?.startsWith("#");
    return (
      <div
        className={`w-6 h-6 rounded-full ${!isHexColor ? (status?.color || "#D1D5DB") : ""}`}
        style={isHexColor ? { backgroundColor: status.color } : {}}
      ></div>
    );
  };

  const colorButtonRef = React.useRef<HTMLButtonElement>(null);

  const renderEditingIndicator = () => {
    if (type === "icon" && editingIcon) {
      const iconOption = iconOptions.find((opt) => opt.value === editingIcon);
      if (iconOption) {
        const IconComponent = iconOption.component;
        return (
          <button
            onClick={onToggleDropdown}
            className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 rounded"
          >
            <IconComponent />
          </button>
        );
      }
    }
    const isHexColor = editingColor?.startsWith("#");
    return (
      <button
        ref={colorButtonRef}
        onClick={onToggleDropdown}
        className={`w-6 h-6 rounded-full ${!isHexColor ? (editingColor || "#D1D5DB") : ""}`}
        style={isHexColor ? { backgroundColor: editingColor } : {}}
      ></button>
    );
  };

  return (
    <div className="flex items-center gap-3 w-full">
      {isEditing ? (
        <div className="relative flex items-center shrink-0">
          {renderEditingIndicator()}
          {type === "color" ? (
            <ColorDropdown
              isOpen={editDropdownOpen}
              onColorSelect={onColorChange || (() => { })}
              onClose={onToggleDropdown}
              buttonRef={colorButtonRef}
            />
          ) : (
            <IconDropdown
              isOpen={editDropdownOpen}
              iconOptions={iconOptions}
              onIconSelect={onIconChange || (() => { })}
              onClose={onToggleDropdown}
            />
          )}
        </div>
      ) : (
        <div className="shrink-0">
          {renderStatusIndicator()}
        </div>
      )}

      {isEditing ? (
        <input
          type="text"
          value={editingName}
          onChange={(e) => onNameChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSaveEdit();
            if (e.key === "Escape") onCancelEdit();
          }}
          className="flex-1 min-w-0 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
          autoFocus
        />
      ) : (
        <span className="text-gray-900 font-normal flex-1 min-w-0 truncate">{status?.name}</span>
      )}

      <div className="flex items-center gap-2 shrink-0">
        {isEditing ? (
          <>
            <button
              onClick={onCancelEdit}
              disabled={isLoading}
              className="text-red-500 hover:text-red-700 disabled:text-gray-300"
            >
              <FaXmark size={16} />
            </button>
            <button
              onClick={onSaveEdit}
              disabled={isLoading || !editingName.trim()}
              className="text-green-600 hover:text-green-700 disabled:text-gray-400"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <FaCheck size={16} />
              )}
            </button>
          
          </>
        ) : isLoading ? (
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0" />
        ) : (
          <>
            <button
              onClick={() => onEdit(status)}
              className="text-green-500 hover:text-green-700 transition-colors"
            >
              <LuPencil size={16} />
            </button>
            <button
              onClick={() => onDelete(status?.id)}
              className="text-red-500 hover:text-red-700 transition-colors"
            >
              <LuTrash2 size={20}  />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default StatusItem;
