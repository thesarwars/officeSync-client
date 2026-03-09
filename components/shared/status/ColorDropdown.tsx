import React, { useRef, useEffect, useState, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";

const colorOptions = [
  { value: "#10B981", label: "Green" },
  { value: "#FBBF24", label: "Yellow" },
  { value: "#8B5CF6", label: "Purple" },
  { value: "#EF4444", label: "Red" },
  { value: "#06B6D4", label: "Cyan" },
  { value: "#F59E0B", label: "Amber" },
  { value: "#84CC16", label: "Lime" },
  { value: "#D946EF", label: "Fuchsia" },
];

interface ColorDropdownProps {
  isOpen: boolean;
  onColorSelect: (color: string) => void;
  onClose: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

const ColorDropdown = ({
  isOpen,
  onColorSelect,
  onClose,
  buttonRef,
}: ColorDropdownProps) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    if (isOpen && buttonRef?.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const dropdownHeight = 320; // Estimated max height
      const spaceBelow = window.innerHeight - rect.bottom;
      
      let top = rect.bottom + window.scrollY + 8;
      if (spaceBelow < dropdownHeight && rect.top > dropdownHeight) {
        top = rect.top + window.scrollY - dropdownHeight - 8;
      }

      setPosition({
        top,
        left: rect.left + window.scrollX,
      });
    }
  }, [isOpen, buttonRef]);

  useLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
    }
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (isOpen) {
      window.addEventListener("resize", updatePosition);
      window.addEventListener("scroll", updatePosition);
      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current && 
          !dropdownRef.current.contains(event.target as Node) &&
          buttonRef?.current &&
          !buttonRef.current.contains(event.target as Node)
        ) {
          onClose();
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        window.removeEventListener("resize", updatePosition);
        window.removeEventListener("scroll", updatePosition);
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isOpen, updatePosition, buttonRef, onClose]);

  if (!isOpen) return null;

  const content = (
    <div 
      ref={dropdownRef}
      style={{
        position: "absolute",
        top: `${position.top}px`,
        left: `${position.left}px`,
        zIndex: 9999,
      }}
      className="bg-white border border-gray-200 rounded-lg shadow-lg p-2 w-32"
    >
      {colorOptions?.map((color) => (
        <button
          key={color?.value}
          onClick={() => {
            onColorSelect(color?.value);
            onClose();
          }}
          className="w-full flex items-center gap-2 p-2 hover:bg-gray-100 rounded text-left"
        >
          <div 
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: color?.value }}
          ></div>
          <span className="text-sm">{color?.label}</span>
        </button>
      ))}
    </div>
  );

  return typeof document !== "undefined" ? createPortal(content, document.body) : null;
};

export default ColorDropdown;
