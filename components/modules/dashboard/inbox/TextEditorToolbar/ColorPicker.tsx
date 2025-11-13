import React, { useState } from "react";
import { VscPaintcan } from "react-icons/vsc";

interface ColorPickerProps {
  onColorSelect: (color: string) => void;
}

const DEFAULT_COLORS = [
  "#000000",
  "#FF0000",
  "#00FF00",
  "#0000FF",
  "#FFFF00",
  "#FF00FF",
  "#00FFFF",
  "#FFA500",
  "#808080",
  "#800000",
  "#008000",
  "#000080",
];

export const ColorPicker: React.FC<ColorPickerProps> = ({ onColorSelect }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsOpen(!isOpen);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className="p-2 rounded hover:bg-gray-100 transition-colors"
        title="Text Color"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <VscPaintcan className="w-4 h-4" />
      </button>
      {isOpen && (
        <div className="absolute w-36 top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10">
          <div className="grid grid-cols-4 gap-1.5" role="grid" aria-label="Color picker">
            {DEFAULT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => {
                  onColorSelect(color);
                  setIsOpen(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsOpen(false);
                  }
                }}
                className="w-7 h-7 rounded-full border border-gray-300 hover:scale-110 focus:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform shadow-sm"
                style={{ backgroundColor: color }}
                title={color}
                aria-label={`Select color ${color}`}
                tabIndex={0}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
