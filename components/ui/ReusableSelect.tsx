/* eslint-disable @typescript-eslint/no-explicit-any */
import Image, { StaticImageData } from "next/image";
import { FaCaretDown } from "react-icons/fa6";
import { useState, useEffect, useRef } from "react";
import {
  Control,
  Controller,
  FieldError,
  FieldErrorsImpl,
  Merge,
} from "react-hook-form";

interface SelectOption {
  value: string;
  label: string;
  color?: string;
}

interface ReusableSelectProps {
  label?: string;
  options: SelectOption[];
  control: Control<any>;
  name: string;
  error?: FieldError | Merge<FieldError, FieldErrorsImpl<any>>;
  leftIcon?: any;
  className?: string;
  placeholder?: string;
}

const ReusableSelect: React.FC<ReusableSelectProps> = ({
  label,
  options = [],
  control,
  name,
  error,
  leftIcon: LeftIcon,
  className = "",
  placeholder = "Select",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isImageIcon = (icon: any): icon is StaticImageData => {
    return icon && typeof icon === "object" && "src" in icon;
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <p className="text-sm text-gray-950">{label}</p>}
      <Controller
        name={name}
        control={control}
        render={({ field }) => {
          const selectedOption = options.find((opt) => opt.value === field.value);

          const handleOptionSelect = (value: string) => {
            field.onChange(value);
            setIsOpen(false);
          };

          return (
            <div
              ref={selectRef}
              className={`relative ${className.includes("w-") ? "" : "w-[360px]"}`}
            >
              <div
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full h-12 px-3 rounded-lg border text-sm focus:outline-none focus:border-blue-500 cursor-pointer flex items-center justify-between bg-white ${
                  error ? "border-red-500" : "border-gray-200"
                }`}
              >
                <div className="flex items-center gap-2">
                  {LeftIcon && (
                    <div className="flex items-center">
                      {isImageIcon(LeftIcon) ? (
                        <Image
                          src={LeftIcon}
                          alt="icon"
                          width={20}
                          height={20}
                          className="w-5 h-5"
                        />
                      ) : typeof LeftIcon === "function" ? (
                        <LeftIcon className="w-4 h-4 text-gray-500" />
                      ) : null}
                    </div>
                  )}
                  {selectedOption?.color && (
                    <div
                      className={`w-3 h-3 rounded-full ${selectedOption.color}`}
                    ></div>
                  )}
                  <span className="text-gray-700">
                    {selectedOption?.label || placeholder}
                  </span>
                </div>
                <FaCaretDown className="w-4 h-4 text-gray-500" />
              </div>

              {isOpen && (
                <div className="absolute top-full left-0 w-full mt-1 bg-[#f6f6f6] border border-gray-200 rounded-lg shadow-lg z-50">
                  {options.map((option, index) => (
                    <div
                      key={index}
                      onClick={() => handleOptionSelect(option.value)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-blue-50 cursor-pointer first:rounded-t-lg last:rounded-b-lg"
                    >
                      {option.color && (
                        <div className={`w-3 h-3 rounded-full ${option.color}`}></div>
                      )}
                      <span className="text-sm">{option.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        }}
      />
      {error && (
        <span className="text-xs text-red-500">{String(error.message)}</span>
      )}
    </div>
  );
};

export default ReusableSelect;
