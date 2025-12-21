"use client";
import React from "react";
import { IoClose } from "react-icons/io5";
import { LABEL_ICONS } from "./labelIcons";

interface LabelIconsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (iconName: string) => void;
  selectedIcon?: string;
}

const LabelIconsModal: React.FC<LabelIconsModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  selectedIcon,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[400px] bg-white rounded-2xl border border-gray-200 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-950">
            Select Label Icon
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <IoClose className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {LABEL_ICONS.map((icon) => {
            const IconComponent = icon.component;
            const isSelected = selectedIcon === icon.name;
            return (
              <button
                key={icon.name}
                onClick={() => {
                  onSelect(icon.name);
                }}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl transition-all ${
                  isSelected
                    ? "bg-blue-50 border-blue-200 text-blue-600"
                    : "hover:bg-gray-50 border border-transparent hover:border-gray-200 text-gray-600"
                }`}
                title={icon.name}
              >
                <IconComponent className="w-6 h-6" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LabelIconsModal;
