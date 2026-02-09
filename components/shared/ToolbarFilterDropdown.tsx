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
  currentPriority: string;
  onPriorityChange: (priority: string) => void;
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
  currentPriority,
  onPriorityChange,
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
      const DROPDOWN_WIDTH = 240; // Increased width for better section layout
      const DROPDOWN_HEIGHT = 350; // Approximate height for both sections
      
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

  const handleStatusSelect = useCallback((status: string) => {
    onStatusChange(status);
  }, [onStatusChange]);

  const handlePrioritySelect = useCallback((priority: string) => {
    onPriorityChange(priority);
  }, [onPriorityChange]);

  const dropdownStyle: React.CSSProperties = useMemo(() => {
    if (!dropdownPosition) return {};
    return {
      position: "fixed",
      top: dropdownPosition.top,
      left: dropdownPosition.left,
      width: "240px",
      transform: dropdownPosition.shouldOpenAbove ? "translateY(-100%)" : "none",
      zIndex: 9999,
    };
  }, [dropdownPosition]);

  const displayFilterText = useMemo(() => {
    const parts = [];
    if (currentStatus !== "All") parts.push(currentStatus);
    if (currentPriority !== "All") parts.push(currentPriority);
    
    if (parts.length === 0) return label;
    return parts.join(", ");
  }, [currentStatus, currentPriority, label]);

  const priorities = ["Low", "Medium", "High"];

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors ${className}`}
        title={label}
      >
        <FilterSVGComponent color="#71717A" />
        <span className="text-sm font-medium text-gray-700 truncate max-w-[120px]">
          {displayFilterText}
        </span>
      </button>

      {isOpen && dropdownPosition &&
        createPortal(
          <div
            ref={dropdownRef}
            style={dropdownStyle}
            className="bg-white rounded-lg shadow-lg border border-gray-200 py-3 animate-in fade-in zoom-in duration-200 max-h-[400px] overflow-y-auto"
          >
            {/* Status Section */}
            <div className="px-3 pb-2 border-b border-gray-100 last:border-0">
              <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1">Status</h3>
              <div className="space-y-1">
                <button
                  onClick={() => handleStatusSelect("All")}
                  className={`w-full px-2 py-1.5 text-left text-xs rounded hover:bg-gray-50 flex items-center justify-between transition-colors ${
                    currentStatus === "All" ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  All Status
                </button>
                {statuses?.map((status) => (
                  <button
                    key={status?.id}
                    onClick={() => handleStatusSelect(status?.name)}
                    className={`w-full px-2 py-1.5 text-left text-xs rounded hover:bg-gray-50 flex items-center gap-2 transition-colors ${
                      currentStatus === status?.name ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-600"
                    }`}
                  >
                    {status?.color && (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: status?.color }}
                      ></span>
                    )}
                    <span className="truncate">{status?.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Priority Section */}
            <div className="px-3 pt-3">
              <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1">Priority</h3>
              <div className="space-y-1">
                <button
                  onClick={() => handlePrioritySelect("All")}
                  className={`w-full px-2 py-1.5 text-left text-xs rounded hover:bg-gray-50 flex items-center justify-between transition-colors ${
                    currentPriority === "All" ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  All Priority
                </button>
                {priorities?.map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePrioritySelect(p)}
                    className={`w-full px-2 py-1.5 text-left text-xs rounded hover:bg-gray-50 flex items-center justify-between transition-colors ${
                      currentPriority === p ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-600"
                    }`}
                  >
                    <span>{p}</span>
                    {currentPriority === p && (
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Apply/Reset footer could go here if needed, but current pattern is instant selection */}
          </div>,
          document.body
        )}
    </>
  );
};

export default ToolbarFilterDropdown;

