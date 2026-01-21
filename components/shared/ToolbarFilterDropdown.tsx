import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from "react";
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

interface DropdownPosition {
  top: string;
  left: string | number;
  shouldOpenAbove: boolean;
}

const ToolbarFilterDropdown: React.FC<ToolbarFilterDropdownProps> = ({
  currentStatus,
  onStatusChange,
  statuses,
  label = "Filter",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition | null>(null);
  
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // State adjustment during render to handle opening/closing transitions safely
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setDropdownPosition(null);
    }
  }

  const updatePosition = useCallback(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const DROPDOWN_WIDTH = 192; // w-48
      const DROPDOWN_HEIGHT = 200; // Approximate height for filters
      
      const spaceBelow = window.innerHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;
      
      // Open above if not enough space below
      const shouldOpenAbove = spaceBelow < DROPDOWN_HEIGHT && spaceAbove > spaceBelow;
      
      let leftPosition: string | number;
      // Check if there is enough space on the right
      if (buttonRect.left + DROPDOWN_WIDTH > window.innerWidth - 16) {
         // Not enough space, align to the right of the button
         leftPosition = `${buttonRect.right - DROPDOWN_WIDTH}px`;
      } else {
         // Enough space, align to the left of the button
         leftPosition = `${buttonRect.left}px`;
      }

      setDropdownPosition({
        top: shouldOpenAbove ? `${buttonRect.top - 8}px` : `${buttonRect.bottom + 8}px`,
        left: leftPosition,
        shouldOpenAbove,
      });
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    if (isOpen) {
      const animationFrame = requestAnimationFrame(updatePosition);
      return () => cancelAnimationFrame(animationFrame);
    }
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (isOpen) {
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [isOpen, updatePosition]);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node) &&
      buttonRef.current &&
      !buttonRef.current.contains(event.target as Node)
    ) {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen, handleClickOutside]);

  const handleSelect = useCallback((status: string) => {
    onStatusChange(status);
    setIsOpen(false);
  }, [onStatusChange]);

  const dropdownStyle: React.CSSProperties = useMemo(() => {
    if (!dropdownPosition) return {};
    return {
      position: "fixed",
      top: dropdownPosition.top,
      left: dropdownPosition.left,
      width: "192px", // w-48
      transform: dropdownPosition.shouldOpenAbove ? "translateY(-100%)" : "none",
      zIndex: 9999,
    };
  }, [dropdownPosition]);

  const displayFilterText = useMemo(() => {
    return currentStatus === "All" ? label : currentStatus;
  }, [currentStatus, label]);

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
          {displayFilterText}
        </span>
      </button>

      {isOpen && dropdownPosition &&
        createPortal(
          <div
            ref={dropdownRef}
            style={dropdownStyle}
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

