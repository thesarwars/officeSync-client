import React from "react";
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

export const ColorPicker: React.FC<ColorPickerProps> = ({ onColorSelect }) => (
  <div className="relative group">
    <button
      type="button"
      className="p-2 rounded hover:bg-gray-100 transition-colors"
      title="Text Color"
    >
      <VscPaintcan className="w-4 h-4" />
    </button>
    <div className="absolute w-36 top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
      <div className="grid grid-cols-4 gap-1.5">
        {DEFAULT_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onColorSelect(color)}
            className="w-7 h-7 rounded-full border border-gray-300 hover:scale-110 transition-transform shadow-sm"
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
    </div>
  </div>
);
