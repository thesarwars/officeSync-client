import React from "react";
import { IconOption } from "./types";

interface IconDropdownProps {
  isOpen: boolean;
  iconOptions: IconOption[];
  onIconSelect: (icon: string) => void;
  onClose: () => void;
}

const IconDropdown: React.FC<IconDropdownProps> = ({
  isOpen,
  iconOptions,
  onIconSelect,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="absolute top-8 left-0 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-2 w-16">
      {iconOptions?.map((option) => {
        const IconComponent = option?.component;
        return (
          <button
            key={option?.value}
            onClick={() => {
              onIconSelect(option?.value);
              onClose();
            }}
            className="w-full flex items-center gap-2 p-2 hover:bg-gray-100 rounded text-left"
          >
            <div className="w-6 h-6 flex items-center justify-center">
              <IconComponent />
            </div>
            {/* <span className="text-sm">{option.label}</span> */}
          </button>
        );
      })}
    </div>
  );
};

export default IconDropdown;
