import React from "react";

const colorOptions = [
  { value: "bg-green-500", label: "Green" },
  { value: "bg-yellow-500", label: "Yellow" },
  { value: "bg-purple-500", label: "Purple" },
  { value: "bg-red-500", label: "Red" },
  { value: "bg-cyan-500", label: "Cyan" },
  { value: "bg-amber-500", label: "Amber" },
  { value: "bg-lime-500", label: "Lime" },
  { value: "bg-fuchsia-500", label: "Fuchsia" },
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
      {colorOptions.map((color) => (
        <button
          key={color.value}
          onClick={() => {
            onColorSelect(color.value);
            onClose();
          }}
          className="w-full flex items-center gap-2 p-2 hover:bg-gray-100 rounded text-left"
        >
          <div className={`w-4 h-4 rounded-full ${color.value}`}></div>
          <span className="text-sm">{color.label}</span>
        </button>
      ))}
    </div>
  );
};

export default ColorDropdown;
