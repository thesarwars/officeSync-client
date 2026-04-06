/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Image, { StaticImageData } from "next/image";
import { FaCaretDown } from "react-icons/fa6";
import { IoCheckmark } from "react-icons/io5";
import { useState, useEffect, useRef } from "react";
import {
  Control,
  Controller,
  FieldError,
  FieldErrorsImpl,
  Merge,
  FieldValues,
  Path,
} from "react-hook-form";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import useDebounce from "@/hooks/useDebounce";

interface SelectOption {
  value: string | number;
  label: string;
  color?: string;
  icon?: any;
  avatar?: any;
  id?: number;
  name?: string;
}

interface ReusableSelectProps<TFieldValues extends FieldValues = FieldValues> {
  label?: string;
  options: SelectOption[];
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  error?: FieldError | Merge<FieldError, FieldErrorsImpl<any>>;
  leftIcon?: any;
  className?: string;
  placeholder?: string;
  showIcons?: boolean;
  showAvatars?: boolean;
  enableSearch?: boolean;
  multiSelect?: boolean;
  searchPlaceholder?: string;
  onSearchChange?: (query: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  disabled?: boolean;
}



const ReusableSelect = <TFieldValues extends FieldValues = FieldValues>({
  label,
  options = [],
  control,
  name,
  error,
  leftIcon: LeftIcon,
  className = "",
  placeholder = "Select",
  showIcons = false,
  showAvatars = false,
  enableSearch = false,
  multiSelect = false,
  searchPlaceholder = "Search...",
  onSearchChange,
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
  disabled = false,
}: ReusableSelectProps<TFieldValues>) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const selectRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const seenOptionsRef = useRef<Map<string | number, SelectOption>>(new Map());

  // Populate seenOptionsRef Map with all unique options seen during the component's lifecycle
  useEffect(() => {
    if (options && options.length > 0) {
      options.forEach(option => {
        const key = option.id || option.value;
        if (key !== undefined && key !== null) {
          seenOptionsRef.current.set(key, option);
        }
      });
    }
  }, [options]);

  const { observerRef } = useInfiniteScroll({
    onLoadMore: onLoadMore || (() => {}),
    hasMore: !!onLoadMore && hasMore,
    isLoading: isLoadingMore,
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && enableSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen, enableSearch]);

  // Handle external search query debounced
  useEffect(() => {
    if (enableSearch && onSearchChange) {
      onSearchChange(debouncedSearchQuery);
    }
  }, [debouncedSearchQuery, enableSearch, onSearchChange]);

  const isImageIcon = (icon: any): icon is StaticImageData | string => {
    return (icon && typeof icon === "object" && "src" in icon) || typeof icon === "string";
  };

  const hexToRgba = (hex: string, opacity: number = 0.1) => {
    if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return `rgba(0, 0, 0, ${opacity})`;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  // Filter options based on search query - only if external search is not provided
  const filteredOptions = (enableSearch && debouncedSearchQuery && !onSearchChange)
    ? options.filter((option) =>
      option?.label?.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      (option?.name && option?.name?.toLowerCase().includes(debouncedSearchQuery.toLowerCase()))
    )
    : options;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <p className="text-sm text-gray-950">{label}</p>}
      <Controller
        name={name}
        control={control}
        render={({ field }) => {
          const isMultiSelectValue = Array.isArray(field.value);
          const selectedValues = (isMultiSelectValue ? field.value : []) as any[];
          const singleValue = (!isMultiSelectValue ? field.value : null) as any;

          const selectedOption = !multiSelect
            ? options.find((opt) => opt.value === singleValue || opt.id === singleValue) || 
              (singleValue !== undefined && singleValue !== null ? (seenOptionsRef.current as any).get(singleValue) : null)
            : null;

          const selectedCount = multiSelect ? selectedValues.length : 0;
          
          // Helper to get option details for multi-select (checks current options then cache)
          const getSelectedOptionDetails = (val: string | number) => {
            return options.find(opt => (opt.id || opt.value) === val) || (seenOptionsRef.current as any).get(val);
          };

          const handleOptionSelect = (value: string | number) => {
            if (multiSelect) {
              // Multi-select: toggle selection
              const currentValues = (Array.isArray(field.value) ? field.value : []) as any[];
              if (currentValues.includes(value)) {
                // Deselect
                field.onChange(currentValues.filter((v: any) => v !== value) as any);
              } else {
                // Select
                field.onChange([...currentValues, value] as any);
              }
            } else {
              // Single select: toggle selection
              if (field.value === value) {
                // Deselect (clear value)
                field.onChange("" as any);
              } else {
                // Select
                field.onChange(value as any);
                setIsOpen(false);
                setSearchQuery("");
              }
            }
          };

          const isSelected = (value: string | number) => {
            if (multiSelect) {
              return selectedValues.includes(value);
            }
            return field.value === value || field.value === value;
          };

          return (
            <div
              ref={selectRef}
              className={`relative ${className.includes("w-") ? "" : "w-full"}`}
            >
              <div
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={`w-full h-12 px-3 rounded-lg border text-sm focus:outline-none focus:border-blue-500 flex items-center justify-between bg-white ${disabled ? "bg-gray-50 cursor-not-allowed opacity-70" : "cursor-pointer"
                  } ${error ? "border-red-500" : "border-gray-200"
                  }`}
              >
                <div className="flex items-center gap-2">
                  {/* Display selected value */}
                  {multiSelect ? (
                    <>
                      {/* Show leftIcon for multi-select placeholder */}
                      {LeftIcon && selectedCount === 0 && (
                        <div className="flex items-center">
                          {isImageIcon(LeftIcon) ? (
                            <Image
                              src={LeftIcon}
                              alt="icon"
                              width={20}
                              height={20}
                              className="w-5 h-5 font-normal text-gray-400"
                            />
                          ) : typeof LeftIcon === "function" ? (
                            <LeftIcon className="w-5 h-5 text-gray-400 font-normal" />
                          ) : null}
                        </div>
                      )}

                      {/* Show icons for selected labels */}
                      {showIcons && selectedCount > 0 ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {selectedValues
                             .map((val: string | number) => getSelectedOptionDetails(val))
                             .filter((opt: SelectOption | undefined): opt is SelectOption => opt !== undefined)
                             .map((opt: SelectOption, idx: number) => (
                              <div
                                key={idx}
                                className="w-6 h-6 rounded flex items-center justify-center shrink-0"
                                style={opt?.color ? { backgroundColor: hexToRgba(opt?.color, 0.15) } : { backgroundColor: "rgba(0,0,0,0.05)" }}
                                title={opt?.label || opt?.name}
                              >
                                {opt?.icon ? (
                                  isImageIcon(opt?.icon) ? (
                                    <Image
                                      src={opt?.icon}
                                      alt={opt?.label}
                                      width={14}
                                      height={14}
                                      className="rounded"
                                    />
                                  ) : (typeof opt.icon === 'function' || typeof opt.icon === 'object') ? (
                                    React.createElement(opt.icon, {
                                      className: "w-3.5 h-3.5",
                                      style: { color: opt.color || "inherit" }
                                    })
                                  ) : null
                                ) : (
                                  <div 
                                    className="w-2.5 h-2.5 rounded-sm" 
                                    style={{ backgroundColor: opt?.color || "#e5e7eb" }} 
                                  />
                                )}
                              </div>
                            ))}
                        </div>
                      ) : showAvatars && selectedCount > 0 ? (
                        <div className="flex items-center gap-1">
                          <div className="flex -space-x-2">
                            {selectedValues
                               .map((val: string | number) => getSelectedOptionDetails(val))
                               .filter((opt: SelectOption | undefined): opt is SelectOption => opt !== undefined)
                               .slice(0, 5)
                               .map((opt: SelectOption, idx: number) => (
                                <div
                                  key={idx}
                                  className="relative inline-block"
                                >
                                  {opt?.avatar ? (
                                    isImageIcon(opt?.avatar) ? (
                                      <Image
                                        src={opt?.avatar}
                                        alt={opt?.label || opt?.name || ""}
                                        width={24}
                                        height={24}
                                        className="rounded-full border-2 border-white"
                                      />
                                    ) : (typeof opt?.avatar === 'function' || typeof opt?.avatar === 'object') ? (
                                      <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center overflow-hidden">
                                        {React.createElement(opt?.avatar, { className: "w-full h-full" })}
                                      </div>
                                    ) : null
                                  ) : (
                                    <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center">
                                      {/* Fallback avatar */}
                                      <span className="text-[10px] text-gray-500 uppercase">
                                        {(opt?.label || opt?.name || "U")[0]}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              ))}
                          </div>
                          {selectedCount > 5 && (
                            <span className="text-xs text-gray-600 font-medium ml-1">
                              +{selectedCount - 5}
                            </span>
                          )}
                          {selectedCount <= 5 && (
                            <span className="text-sm text-gray-700">
                              {selectedCount}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-700">
                          {selectedCount > 0
                            ? `${selectedCount} selected`
                            : placeholder}
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      {/* Show leftIcon only when no option is selected (placeholder state) */}
                      {LeftIcon && !selectedOption && (
                        <div className="flex items-center">
                          {isImageIcon(LeftIcon) ? (
                            <Image
                              src={LeftIcon}
                              alt="icon"
                              width={20}
                              height={20}
                              className="w-5 h-5 font-normal text-gray-400"
                            />
                          ) : typeof LeftIcon === "function" ? (
                            <LeftIcon className="w-5 h-5 text-gray-400 font-normal" />
                          ) : null}
                        </div>
                      )}

                      {/* Show avatar for selected option */}
                      {showAvatars && selectedOption && (
                        selectedOption?.avatar ? (
                          isImageIcon(selectedOption?.avatar) ? (
                            <Image
                              src={selectedOption?.avatar}
                              alt={selectedOption?.label || selectedOption?.name || ""}
                              width={20}
                              height={20}
                              className="rounded-full"
                            />
                          ) : (typeof selectedOption.avatar === 'function' || typeof selectedOption.avatar === 'object') ? (
                            <div className="w-5 h-5 flex items-center justify-center">
                              {React.createElement(selectedOption.avatar, { className: "w-full h-full" })}
                            </div>
                          ) : null
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                            <span className="text-[10px] text-gray-500 uppercase font-medium">
                              {(selectedOption?.label || selectedOption?.name || placeholder)[0]}
                            </span>
                          </div>
                        )
                      )}
                      {/* Show icon for selected option */}
                      {showIcons && selectedOption?.icon && (
                        isImageIcon(selectedOption?.icon) ? (
                          <Image
                            src={selectedOption?.icon}
                            alt={selectedOption?.label}
                            width={20}
                            height={20}
                            className="rounded"
                          />
                        ) : (typeof selectedOption?.icon === 'function' || typeof selectedOption?.icon === 'object') ? (
                          <div 
                            className="w-6 h-6 rounded flex items-center justify-center"
                            style={selectedOption?.color ? { backgroundColor: hexToRgba(selectedOption?.color, 0.1) } : {}}
                          >
                            {React.createElement(selectedOption?.icon, { 
                                className: "w-4 h-4", 
                                style: { color: selectedOption?.color || "inherit" } 
                            })}
                          </div>
                        ) : null
                      )}
                      {/* Show color dot for selected option (only if no icon or if specifically requested) */}
                      {selectedOption?.color && !selectedOption?.icon && (
                        <div
                          className={`w-3 h-3 rounded-full ${selectedOption?.color?.startsWith('bg-') ? selectedOption?.color : ""}`}
                          style={!selectedOption?.color?.startsWith('bg-') ? { backgroundColor: selectedOption?.color } : {}}
                        ></div>
                      )}
                      <span className="text-gray-700">
                        {selectedOption?.label || selectedOption?.name || placeholder}
                      </span>
                    </>
                  )}
                </div>
                <FaCaretDown className="w-4 h-4 text-gray-500" />
              </div>

              {isOpen && (
                <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto">
                  {/* Search Input */}
                  {enableSearch && (
                    <div className="p-2 border-b border-gray-200 sticky top-0 bg-white">
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={handleSearch}
                        placeholder={searchPlaceholder}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  )}

                  {/* Options List */}
                  <div className="py-2">
                    {filteredOptions?.length === 0 && !isLoadingMore ? (
                      <div className="px-4 py-2 text-sm text-gray-500 text-center">
                        No options found
                      </div>
                    ) : (
                      <>
                        {filteredOptions?.map((option, index) => {
                          const optionValue = option?.id || option?.value;
                          const selected = isSelected(optionValue);

                          return (
                            <div
                              key={index}
                              onClick={() => handleOptionSelect(optionValue)}
                              className={`flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors ${selected ? "bg-blue-50" : ""
                                }`}
                            >
                              <div className="flex items-center gap-3">
                                {/* Show avatar */}
                                {showAvatars && (
                                  option?.avatar ? (
                                    isImageIcon(option?.avatar) ? (
                                      <Image
                                        src={option?.avatar}
                                        alt={option?.label || option?.name || ""}
                                        width={20}
                                        height={20}
                                        className="rounded-full"
                                      />
                                    ) : (typeof option.avatar === 'function' || typeof option.avatar === 'object') ? (
                                      <div className="w-5 h-5 flex items-center justify-center">
                                        {React.createElement(option.avatar, { className: "w-full h-full" })}
                                      </div>
                                    ) : null
                                  ) : (
                                    <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                                      <span className="text-[10px] text-gray-500 uppercase font-medium">
                                        {(option?.label || option?.name || "U")[0]}
                                      </span>
                                    </div>
                                  )
                                )}
                                {/* Show icon */}
                                {showIcons && option?.icon && (
                                  isImageIcon(option?.icon) ? (
                                    <Image
                                      src={option?.icon}
                                      alt={option?.label}
                                      width={20}
                                      height={20}
                                      className="rounded"
                                    />
                                  ) : (typeof option?.icon === 'function' || typeof option?.icon === 'object') ? (
                                    <div
                                      className="w-6 h-6 rounded flex items-center justify-center"
                                      style={option?.color ? { backgroundColor: hexToRgba(option?.color, 0.1) } : {}}
                                    >
                                      {React.createElement(option?.icon, {
                                        className: "w-4 h-4",
                                        style: { color: option?.color || "inherit" }
                                      })}
                                    </div>
                                  ) : null
                                )}
                                {/* Show color dot (only if no icon) */}
                                {option?.color && !option?.icon && (
                                  <div
                                    className={`w-3 h-3 rounded-full ${option?.color?.startsWith('bg-') ? option?.color : ""}`}
                                    style={!option?.color?.startsWith('bg-') ? { backgroundColor: option?.color } : {}}
                                  ></div>
                                )}
                                <span className="text-sm text-gray-900">
                                  {option?.label || option?.name}
                                </span>
                              </div>
                              {/* Checkmark for selected */}
                              {selected && (
                                <IoCheckmark className="w-4 h-4 text-blue-600" />
                              )}
                            </div>
                          );
                        })}

                        {/* Infinite Scroll Sentinel & Loading Indicators */}
                        {onLoadMore && (
                          <div className="py-2">
                            {hasMore && observerRef && <div ref={observerRef} className="h-1" />}

                            {isLoadingMore && (
                              <div className="flex items-center justify-center py-2">
                                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-[10px] text-gray-500 font-medium">Loading more...</span>
                              </div>
                            )}

                            {!hasMore && filteredOptions?.length > 0 && (
                              <div className="text-center text-[10px] text-gray-400 py-1 uppercase tracking-wider font-medium">
                                No more options
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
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
