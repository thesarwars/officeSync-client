import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import FilterSVGComponent from "@/public/assets/dashboard-svg/Filter";

interface StatusOption {
  id: string | number;
  name: string;
  color?: string;
}

interface ToolbarFilterDropdownProps {
  currentStatus: string;
  onStatusChange: (status: string) => void;
  statuses: StatusOption[];
  label?: string;
  className?: string;
}

const ToolbarFilterDropdown: React.FC<ToolbarFilterDropdownProps> = ({
  currentStatus,
  onStatusChange,
  statuses,
  label = "Filter",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Handle positioning
  useLayoutEffect(() => {
    if (isOpen && buttonRef.current && dropdownRef.current) {
      const updatePosition = () => {
        if (!buttonRef.current || !dropdownRef.current) return;
        const buttonRect = buttonRef.current.getBoundingClientRect();
        const DROPDOWN_WIDTH = 192; // w-48
        
        dropdownRef.current.style.position = "fixed";
        dropdownRef.current.style.top = `${buttonRect.bottom + 8}px`; // slight offset
        dropdownRef.current.style.width = `${DROPDOWN_WIDTH}px`;
        dropdownRef.current.style.zIndex = "9999";
        
        // Check if there is enough space on the right
        if (buttonRect.left + DROPDOWN_WIDTH > window.innerWidth - 16) {
           // Not enough space, align to the right of the button
           dropdownRef.current.style.left = `${buttonRect.right - DROPDOWN_WIDTH}px`;
        } else {
           // Enough space, align to the left of the button
           dropdownRef.current.style.left = `${buttonRect.left}px`;
        }
      };

      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);

      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [isOpen]);

  const handleSelect = (status: string) => {
    onStatusChange(status);
    setIsOpen(false);
  };

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors ${className}`}
        title={label}
      >
        <FilterSVGComponent color="#71717A" />
        <span className="text-sm font-medium text-gray-700">
          {currentStatus === "All" ? label : currentStatus}
        </span>
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            className="bg-white rounded-lg shadow-lg border border-gray-200 py-2 animate-in fade-in zoom-in duration-200"
          >
            <button
              onClick={() => handleSelect("All")}
              className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 ${
                currentStatus === "All"
                  ? "bg-blue-50 text-blue-600 font-medium"
                  : "text-gray-700"
              }`}
            >
              All
            </button>
            {statuses?.map((status) => (
              <button
                key={status.id}
                onClick={() => handleSelect(status.name)}
                className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 ${
                  currentStatus === status.name
                    ? "bg-blue-50 text-blue-600 font-medium"
                    : "text-gray-700"
                }`}
              >
                {status.color && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: status.color }}
                  ></span>
                )}
                <span className="truncate">{status.name}</span>
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
};

export default ToolbarFilterDropdown;
