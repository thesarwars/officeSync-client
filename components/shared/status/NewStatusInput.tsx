import React from "react";
import { RxDragHandleDots2 } from "react-icons/rx";
import { FaCheck, FaXmark } from "react-icons/fa6";
import ColorDropdown from "./ColorDropdown";
import IconDropdown from "./IconDropdown";
import { IconOption } from "./types";

interface NewStatusInputProps {
  newStatusName: string;
  selectedColor?: string;
  selectedIcon?: string;
  isDropdownOpen: boolean;
  onNameChange: (name: string) => void;
  onColorChange?: (color: string) => void;
  onIconChange?: (icon: string) => void;
  onToggleDropdown: () => void;
  onSave: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  type?: 'color' | 'icon';
  iconOptions?: IconOption[];
}

const NewStatusInput = ({
  newStatusName,
  selectedColor,
  selectedIcon,
  isDropdownOpen,
  onNameChange,
  onColorChange,
  onIconChange,
  onToggleDropdown,
  onSave,
  onCancel,
  isLoading = false,
  type = 'color',
  iconOptions = [],
}: NewStatusInputProps) => {
  const colorButtonRef = React.useRef<HTMLButtonElement>(null);

  const renderIndicator = () => {
    if (type === 'icon' && selectedIcon) {
      const iconOption = iconOptions.find(opt => opt.value === selectedIcon);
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
    const isHexColor = selectedColor?.startsWith("#");
    return (
      <button
        ref={colorButtonRef}
        onClick={onToggleDropdown}
        className={`w-6 h-6 rounded-full ${!isHexColor ? (selectedColor || "#D1D5DB") : ""}`}
        style={isHexColor ? { backgroundColor: selectedColor } : {}}
      ></button>
    );
  };

  return (
    <div className="w-full h-[58px] rounded-lg border border-gray-200 bg-white px-4 flex items-center justify-between">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <RxDragHandleDots2 className="text-gray-400 shrink-0" size={20} />

        <div className="relative flex items-center shrink-0">
          {renderIndicator()}

          {type === 'color' ? (
            <ColorDropdown
              isOpen={isDropdownOpen}
              onColorSelect={onColorChange!}
              onClose={onToggleDropdown}
              buttonRef={colorButtonRef}
            />
          ) : (
            <IconDropdown
              isOpen={isDropdownOpen}
              iconOptions={iconOptions}
              onIconSelect={onIconChange!}
              onClose={onToggleDropdown}
            />
          )}
        </div>

        <input
          type="text"
          placeholder="Enter Status Name"
          value={newStatusName}
          onChange={(e) => onNameChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSave();
            if (e.key === "Escape") onCancel();
          }}
          className="flex-1 min-w-0 font-normal text-gray-900 placeholder:text-gray-400 bg-transparent border-none outline-none disabled:opacity-50"
          autoFocus
          disabled={isLoading}
        />
      </div>

      <div className="flex items-center gap-2 shrink-0">
     
        <button
          onClick={onCancel}
          disabled={isLoading}
          className="text-red-500 hover:text-red-700 disabled:text-gray-300"
        >
          <FaXmark size={16} />
        </button>
           <button
          onClick={onSave}
          disabled={!newStatusName.trim() || isLoading}
          className="text-green-600 hover:text-green-700 disabled:text-gray-400"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
          ) : (
            <FaCheck size={16} />
          )}
        </button>
      </div>
    </div>
  );
};

export default NewStatusInput;
