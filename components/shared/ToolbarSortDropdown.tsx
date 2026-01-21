import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import SortSVGComponent from "@/public/assets/dashboard-svg/Sort";

interface ToolbarSortDropdownProps {
  currentSort: string;
  onSortChange: (sort: string) => void;
  options: string[];
  label?: string;
  className?: string;
}

interface DropdownPosition {
  top: string;
  left: string | number;
  shouldOpenAbove: boolean;
}

const ToolbarSortDropdown: React.FC<ToolbarSortDropdownProps> = ({
  currentSort,
  onSortChange,
  options,
  label = "Sort",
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
      const DROPDOWN_HEIGHT = 160; // Approximate height for options
      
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

  const handleSelect = useCallback((option: string) => {
    onSortChange(option);
    setIsOpen(false);
  }, [onSortChange]);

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

  const displaySortText = useMemo(() => {
    return !currentSort || currentSort === "Date Created" || currentSort === "All"
      ? label
      : currentSort;
  }, [currentSort, label]);

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors ${className}`}
        title={label}
      >
        <SortSVGComponent color="#71717A" />
        <span className="text-sm font-medium text-gray-700">{displaySortText}</span>
      </button>

      {isOpen && dropdownPosition &&
        createPortal(
          <div
            ref={dropdownRef}
            style={dropdownStyle}
            className="bg-white rounded-lg shadow-lg border border-gray-200 py-2 animate-in fade-in zoom-in duration-200"
          >
            {options.map((option) => (
              <button
                key={option}
                onClick={() => handleSelect(option)}
                className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 ${
                  currentSort === option
                    ? "bg-blue-50 text-blue-600 font-medium"
                    : "text-gray-700"
                }`}
              >
                {option}
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
};

export default ToolbarSortDropdown;

