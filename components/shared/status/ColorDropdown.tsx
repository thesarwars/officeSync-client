import React from "react";

const colorOptions = [
  { value: "#10B981", label: "Green" },
  { value: "#F59E0B", label: "Yellow" },
  { value: "#8B5CF6", label: "Purple" },
  { value: "#EF4444", label: "Red" },
  { value: "#06B6D4", label: "Cyan" },
  { value: "#F59E0B", label: "Amber" },
  { value: "#84CC16", label: "Lime" },
  { value: "#D946EF", label: "Fuchsia" },
];

interface ColorDropdownProps {
  isOpen: boolean;
  onColorSelect: (color: string) => void;
  onClose: () => void;
}

const ColorDropdown: React.FC<ColorDropdownProps> = ({
  isOpen,
  onColorSelect,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="absolute top-8 left-0 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-2 w-32">
      {colorOptions?.map((color) => (
        <button
          key={color?.value}
          onClick={() => {
            onColorSelect(color?.value);
            onClose();
          }}
          className="w-full flex items-center gap-2 p-2 hover:bg-gray-100 rounded text-left"
        >
          <div 
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: color?.value }}
          ></div>
          <span className="text-sm">{color?.label}</span>
        </button>
      ))}
    </div>
  );
};

export default ColorDropdown;
