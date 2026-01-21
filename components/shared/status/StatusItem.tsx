import React from "react";
import { BsThreeDotsVertical } from "react-icons/bs";
import { MdOutlineDelete } from "react-icons/md";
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
}

const StatusItem: React.FC<StatusItemProps> = ({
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
}) => {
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
        className={`w-6 h-6 rounded-full ${!isHexColor ? (status?.color || "bg-gray-300") : ""}`}
        style={isHexColor ? { backgroundColor: status.color } : {}}
      ></div>
    );
  };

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
        onClick={onToggleDropdown}
        className={`w-6 h-6 rounded-full ${!isHexColor ? (editingColor || "bg-gray-300") : ""}`}
        style={isHexColor ? { backgroundColor: editingColor } : {}}
      ></button>
    );
  };

  return (
    <>
      {isEditing ? (
        <div className="relative flex items-center">
          {renderEditingIndicator()}
          {type === "color" ? (
            <ColorDropdown
              isOpen={editDropdownOpen}
              onColorSelect={onColorChange || (() => { })}
              onClose={onToggleDropdown}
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
        renderStatusIndicator()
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
              onClick={onSaveEdit}
              className="text-green-600 hover:text-green-700"
            >
              <FaCheck size={16} />
            </button>
            <button
              onClick={onCancelEdit}
              className="text-red-500 hover:text-red-700"
            >
              <FaXmark size={16} />
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onEdit(status)}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <BsThreeDotsVertical size={16} />
            </button>
            <button
              onClick={() => onDelete(status?.id)}
              className="text-red-500 hover:text-red-700 transition-colors"
            >
              <MdOutlineDelete size={20} />
            </button>
          </>
        )}
      </div>
    </>
  );
};

export default StatusItem;
