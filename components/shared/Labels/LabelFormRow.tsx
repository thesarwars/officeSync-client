/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useRef } from "react";
import { FaCheck, FaXmark, FaChevronDown } from "react-icons/fa6";
import { ImSpinner2 } from "react-icons/im";
import ColorDropdown from "@/components/shared/status/ColorDropdown";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import OfficeWorkSVGComponent from "@/public/assets/iconLibrary/OfficeWork";

// 1fr for Name so it fills available space without dominating; px-fixed for other cols
export const COL_TEMPLATE = "grid grid-cols-[1fr_70px_110px_80px_80px]";

interface LabelFormRowProps {
  /** Label name text input value */
  labelName: string;
  selectedIcon: string;
  selectedColor: string;
  showColorDropdown: boolean;
  isLoading: boolean;
  /** Extra cells to render after the name cell (usage/lastApplied/created placeholders) */
  extraCells?: React.ReactNode;
  onNameChange: (v: string) => void;
  onColorToggle: () => void;
  onColorSelect: (c: string) => void;
  onColorClose: () => void;
  onIconModalOpen: () => void;
  onSave: () => void;
  onCancel: () => void;
}

const LabelFormRow = ({
  labelName,
  selectedIcon,
  selectedColor,
  showColorDropdown,
  isLoading,
  extraCells,
  onNameChange,
  onColorToggle,
  onColorSelect,
  onColorClose,
  onIconModalOpen,
  onSave,
  onCancel,
}: LabelFormRowProps) => {
  const colorPickerRef = useRef<HTMLDivElement>(null);

  return (
    <div className={`${COL_TEMPLATE} gap-2 px-3 py-3 border-b border-gray-200 bg-blue-50/30 items-center animate-in fade-in duration-200`}>
      {/* Name cell */}
      <div className="flex items-center gap-2 min-w-0">
        {/* Color picker */}
        <div className="relative shrink-0" ref={colorPickerRef}>
          <button
            type="button"
            onClick={onColorToggle}
            className="flex items-center gap-1 px-1.5 py-1 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm"
          >
            <div
              className="w-3.5 h-3.5 rounded-full border border-gray-100"
              style={{ backgroundColor: selectedColor }}
            />
            <FaChevronDown
              className={`w-2 h-2 text-gray-400 transition-transform ${showColorDropdown ? "rotate-180" : ""}`}
            />
          </button>
          <ColorDropdown
            isOpen={showColorDropdown}
            onColorSelect={onColorSelect}
            onClose={onColorClose}
            buttonRef={colorPickerRef as any}
          />
        </div>

        {/* Icon picker */}
        <button
          type="button"
          onClick={onIconModalOpen}
          className="w-7 h-7 shrink-0 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors border border-gray-200 bg-white"
        >
          {selectedIcon ? (
            <span className="text-base">
              {React.createElement(getLibraryIcon(selectedIcon) || "span")}
            </span>
          ) : (
            <OfficeWorkSVGComponent color={selectedColor} className="w-4 h-4" />
          )}
        </button>

        {/* Name input */}
        <input
          type="text"
          value={labelName}
          onChange={(e) => onNameChange(e.target.value)}
          autoFocus
          placeholder="Enter Label Name"
          className="flex-1 min-w-0 text-sm bg-transparent border-none outline-none font-medium text-gray-950 focus:ring-0 placeholder:text-gray-400 truncate"
          onKeyDown={(e) => {
            if (e.key === "Enter") onSave();
            if (e.key === "Escape") onCancel();
          }}
        />
      </div>

      {/* Extra cells (usage / lastApplied / created — shown as empty or with real values) */}
      {extraCells}

      {/* Action buttons */}
      <div className="flex items-center justify-end gap-1">
        <button
          onClick={onCancel}
          className="p-1 hover:bg-red-50 rounded-lg transition-colors group"
          disabled={isLoading}
          title="Cancel"
        >
          <FaXmark className="w-3.5 h-3.5 text-gray-400 group-hover:text-red-500" />
        </button>
        <button
          onClick={onSave}
          className="p-1 hover:bg-green-50 rounded-lg transition-colors group"
          disabled={isLoading}
          title="Save"
        >
          {isLoading ? (
            <ImSpinner2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
          ) : (
            <FaCheck className="w-3.5 h-3.5 text-green-600" />
          )}
        </button>
      </div>
    </div>
  );
};

export default LabelFormRow;
