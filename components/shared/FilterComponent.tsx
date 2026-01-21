import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { TiArrowSortedDown } from "react-icons/ti";

interface FilterComponentProps<T extends string> {
  value: T;
  options: T[];
  onSelect: (value: T) => void;
  className?: string;
  minWidth?: string;
}

const FilterComponent = <T extends string>({
  value,
  options,
  onSelect,
  className,
  minWidth = "98px",
}: FilterComponentProps<T>) => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle outside click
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
        
        // Basic positioning logic
        dropdownRef.current.style.position = "fixed";
        dropdownRef.current.style.top = `${buttonRect.bottom + 4}px`;
        dropdownRef.current.style.left = `${buttonRect.left}px`;
        dropdownRef.current.style.width = `${buttonRect.width}px`;
        dropdownRef.current.style.minWidth = minWidth;
        dropdownRef.current.style.zIndex = "9999";
      };

      updatePosition();
      
      // Update on scroll/resize
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);

      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [isOpen, minWidth]);

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`h-10 px-3.5 py-2.5 bg-gray-100 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-between hover:bg-gray-200 transition-colors ${className || ""}`}
        style={{ minWidth }}
      >
        <span>{value}</span>
        <TiArrowSortedDown className="w-4 h-4 ml-2" />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            className="bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden animate-in fade-in zoom-in duration-200"
          >
            {options.map((option) => (
              <button
                key={option}
                onClick={() => {
                  onSelect(option);
                  setIsOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-sm text-gray-950 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg transition-colors"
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

export default FilterComponent;
