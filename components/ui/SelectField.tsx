"use client";

import React, { useState, useRef, useEffect, forwardRef } from "react";
// import Image from "next/image";
// import selectIcon from "@/public/assets/onboarding/select.png";
import { IoCaretDownOutline } from "react-icons/io5";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  label?: string;
  error?: string;
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

const SelectField = forwardRef<HTMLDivElement, SelectFieldProps>(
  ({ label, error, options, value, onChange, className }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown on outside click
    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      }
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

    const handleSelect = (selectedValue: string) => {
      if (onChange) onChange(selectedValue);
      setIsOpen(false);
    };

    const selectedLabel =
      options.find((option) => option.value === value)?.label ||
      "Select answer";

    return (
      <div
        className={`relative ${className ? "" : "w-full"}`}
        ref={dropdownRef}
      >
        {label && (
          <label className="block text-base font-normal text-gray-950">
            {label}
          </label>
        )}

        <div
          ref={ref}
          className={
            className ||
            `relative w-full border ${
              error ? "border-red-500" : "border-gray-200"
            } rounded-lg h-12 px-3.5 py-3.5 bg-white flex items-center justify-between cursor-pointer focus-within:ring-2 focus-within:ring-blue-600`
          }
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span
            className={`text-sm select-none ${
              value ? "text-gray-950" : "text-gray-400"
            }`}
          >
            {selectedLabel}
          </span>

          <IoCaretDownOutline className="w-4 h-4 pointer-events-none" />
          {/* <Image
            src={selectIcon}
            alt="Select icon"
            width={16}
            height={16}
            className="pointer-events-none "
          /> */}
        </div>

        {isOpen && (
          <div className="absolute top-full mt-0.5 w-full max-h-[180px] bg-gray-50 border border-gray-200 rounded-lg overflow-y-auto shadow-md z-50">
            <ul className="px-2 py-1 space-y-1">
              {options.map((option) => (
                <li
                  key={option.value}
                  onClick={() => handleSelect(option.value)}
                  className={`px-4 py-2 rounded-md text-sm cursor-pointer ${
                    option.value === value
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-950 hover:bg-gray-100"
                  }`}
                >
                  {option.label}
                </li>
              ))}
            </ul>
          </div>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  }
);

SelectField.displayName = "SelectField";

export default SelectField;
