"use client";
import React, { useState } from "react";
import { IoClose, IoChevronBack, IoChevronForward } from "react-icons/io5";
import { LIBRARY_ICONS } from "./libraryIcons";

interface LibraryIconModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (iconName: string) => void;
  selectedIcon?: string;
}

const ITEMS_PER_PAGE = 20;

const LibraryIconModal: React.FC<LibraryIconModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  selectedIcon,
}) => {
  const [currentPage, setCurrentPage] = useState(1);

  if (!isOpen) return null;

  const totalPages = Math.ceil(LIBRARY_ICONS.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentIcons = LIBRARY_ICONS.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(prev => prev - 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-[450px] bg-white rounded-2xl border border-gray-200 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-950">
            Select Library Icon
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <IoClose className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-4 min-h-[250px]">
          {currentIcons.map((icon) => {
            const IconComponent = icon.component as React.ElementType;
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

        <div className="flex items-center justify-between mt-8 pt-4 border-t border-gray-100">
          <button
            onClick={handlePrev}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <IoChevronBack className="w-4 h-4" />
            Prev
          </button>
          
          <span className="text-sm font-medium text-gray-500">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={handleNext}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Next
            <IoChevronForward className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LibraryIconModal;
