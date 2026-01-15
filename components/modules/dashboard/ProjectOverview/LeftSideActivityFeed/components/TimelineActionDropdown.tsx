"use client";
import React, { useRef, useEffect, useState, useLayoutEffect, useCallback, useMemo, memo } from "react";
import { createPortal } from "react-dom";

interface Action {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: "danger" | "default";
}

interface TimelineActionDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  actions: Action[];
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}

interface DropdownPosition {
  top: string;
  left: string | number;
  transform: string;
}

const TimelineActionDropdown: React.FC<TimelineActionDropdownProps> = memo(({
  isOpen,
  onClose,
  actions,
  buttonRef,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition | null>(null);

  useLayoutEffect(() => {
    if (isOpen && buttonRef?.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const dropdownWidth = 144; // w-36 = 144px
      const dropdownHeight = actions.length * 40; // Approx height
      const spaceBelow = window.innerHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;
      const viewportWidth = window.innerWidth;

      const shouldOpenAbove = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

      let leftPosition: string | number;
      let transformValue: string;

      if (viewportWidth < 640) {
        const rightEdge = buttonRect.right;
        if (rightEdge + dropdownWidth > viewportWidth) {
           leftPosition = `${viewportWidth - dropdownWidth - 16}px`;
        } else {
           leftPosition = `${buttonRect.left}px`;
        }
        transformValue = shouldOpenAbove ? 'translateY(-100%)' : 'none';
      } else {
        leftPosition = `${buttonRect.right - dropdownWidth}px`;
        transformValue = shouldOpenAbove ? 'translateY(-100%)' : 'none';
      }

      const newPosition = {
        top: shouldOpenAbove ? `${buttonRect.top - 4}px` : `${buttonRect.bottom + 4}px`,
        left: leftPosition,
        transform: transformValue,
      };

      // Only update if position actually changed to avoid cascading renders
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDropdownPosition(prev => {
        if (prev?.top === newPosition.top && 
            prev?.left === newPosition.left && 
            prev?.transform === newPosition.transform) {
          return prev;
        }
        return newPosition;
      });
    } else if (!isOpen) {
      setDropdownPosition(null);
    }
  }, [isOpen, buttonRef, actions.length]);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node) &&
      buttonRef?.current &&
      !buttonRef.current.contains(event.target as Node)
    ) {
      onClose();
    }
  }, [onClose, buttonRef]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, handleClickOutside]);

  const dropdownStyle: React.CSSProperties = useMemo(() => {
    if (!dropdownPosition) return {};
    return {
      position: "fixed",
      top: dropdownPosition.top,
      left: dropdownPosition.left,
      transform: dropdownPosition.transform,
      zIndex: 9999,
    };
  }, [dropdownPosition]);

  if (!isOpen || !dropdownPosition) return null;

  return createPortal(
    <div
      ref={dropdownRef}
      style={dropdownStyle}
      className="bg-white rounded-lg shadow-xl border border-gray-200 w-36 py-1 overflow-hidden"
    >
      {actions.map((action, index) => (
        <button
          key={index}
          onClick={() => {
            action.onClick();
            onClose();
          }}
          className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors whitespace-nowrap ${
            action.variant === "danger" 
              ? "text-red-600 hover:bg-red-50" 
              : "text-gray-700 hover:bg-gray-50"
          }`}
        >
          <span className="shrink-0">{action.icon}</span>
          <span>{action.label}</span>
        </button>
      ))}
    </div>,
    document.body
  );
});

TimelineActionDropdown.displayName = "TimelineActionDropdown";

export default TimelineActionDropdown;
