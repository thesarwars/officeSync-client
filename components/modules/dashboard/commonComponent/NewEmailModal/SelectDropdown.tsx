"use client";
import React, { useState, useMemo } from "react";
import { FaCaretDown, FaSearch } from "react-icons/fa";
import ProjectSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Project";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Tasks";
import ReminderSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Reminder";
import CircularCheckbox from "@/components/ui/CircularCheckbox";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { CgSpinner } from "react-icons/cg";

interface DropdownOption {
  id: string;
  name: string;
  icon?: string | null;
  color?: string;
}

interface SelectDropdownProps {
  type: "project" | "task" | "reminder";
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  isLoading?: boolean;
  isError?: boolean;
  placeholder?: string;
  disabled?: boolean;
  onSearchChange?: (query: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
}

import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

const SelectDropdown: React.FC<SelectDropdownProps> = ({
  type,
  value,
  onChange,
  options,
  isLoading,
  isError,
  placeholder,
  disabled,
  onSearchChange,
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { observerRef } = useInfiniteScroll({
    onLoadMore: onLoadMore || (() => {}),
    hasMore: !!onLoadMore && hasMore,
    isLoading: isLoadingMore,
  });

  const getIcon = () => {
    switch (type) {
      case "project":
        return <ProjectSVGComponent color={"#3b82f6"} />;
      case "task":
        return <TaskSVGComponent color={"#3b82f6"} />;
      case "reminder":
        return <ReminderSVGComponent color={"#3b82f6"} />;
    }
  };

  const getPlaceholder = () => {
    if (placeholder) return placeholder;
    switch (type) {
      case "project":
        return "Select Project";
      case "task":
        return "Select Task";
      case "reminder":
        return "Set reminder after";
    }
  };

  const filteredOptions = useMemo(() => {
    if (onSearchChange) return options; // Use server-side search results
    if (!searchQuery) return options;
    return options?.filter((opt) =>
      opt?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase())
    );
  }, [options, searchQuery, onSearchChange]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (onSearchChange) {
      onSearchChange(query);
    }
  };

  const selectedOption = options?.find((opt) => opt?.id === value);

  const renderOptionIcon = (option: DropdownOption) => {
    if (type === "project") {
      const LibIcon = option?.icon ? getLibraryIcon(option?.icon) : null;
      return LibIcon ? (
        <LibIcon className="w-5 h-5 text-gray-600" />
      ) : (
        <div className="w-5 h-5 bg-gray-200 rounded" />
      );
    }
    if (type === "task" && option?.color) {
      return (
        <div
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: option?.color }}
        />
      );
    }
    return null;
  };

  return (
    <div className="relative">
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`md:w-[275px] w-full h-[52px] p-3.5 rounded-lg border border-gray-200 flex items-center justify-between bg-white transition-colors ${
          disabled ? "cursor-not-allowed opacity-70" : "hover:bg-gray-50"
        }`}
      >
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="shrink-0">{getIcon()}</span>
          <span className="text-gray-700 truncate">
            {selectedOption ? selectedOption?.name : getPlaceholder()}
          </span>
        </div>
        <FaCaretDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 w-[275px] shadow-lg p-3.5 rounded-lg border border-gray-200 bg-white z-50">
          {type !== "reminder" && (
            <>
              {/* <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-3 cursor-pointer hover:text-blue-600 text-gray-700">
                <FaPlus className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-sm font-medium">
                  New {type === "project" ? "Project" : "Task"}
                </span>
              </div> */}
              <div className="flex items-center gap-2 mb-3 bg-gray-50 border border-gray-100 rounded-md px-2 py-1.5 focus-within:border-blue-300">
                <FaSearch className="w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder={`Search ${type}...`}
                  className="flex-1 text-sm outline-none bg-transparent"
                />
              </div>
            </>
          )}

          <div className="max-h-[200px] overflow-y-auto space-y-1 custom-scrollbar">
            {isLoading && !isLoadingMore ? (
              <div className="flex items-center justify-center py-4">
                <CgSpinner className="w-6 h-6 animate-spin text-blue-500" />
              </div>
            ) : isError ? (
              <div className="text-center py-4 text-sm text-red-500">
                Failed to load {type}s
              </div>
            ) : filteredOptions.length === 0 && !isLoadingMore ? (
              <div className="text-center py-4 text-sm text-gray-500">
                No {type}s found
              </div>
            ) : (
              <>
                {filteredOptions?.map((option) => (
                  <button
                    key={option?.id}
                    onClick={() => {
                      onChange(value === option?.id ? "" : option?.id);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-md hover:bg-gray-50 transition-colors ${
                      value === option?.id ? "bg-blue-50" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {renderOptionIcon(option)}
                      <span className="text-sm text-gray-700 truncate">{option?.name}</span>
                    </div>
                    <CircularCheckbox checked={value === option?.id} />
                  </button>
                ))}

                {/* Infinite Scroll Sentinel & Loading Indicators */}
                {onLoadMore && (
                  <div className="py-2">
                    {hasMore && observerRef && (
                      <div ref={observerRef} key={isLoadingMore ? 'loading' : 'idle'} className="h-1" />
                    )}

                    {hasMore && isLoadingMore && (
                      <div className="flex items-center justify-center py-2">
                        <CgSpinner className="w-4 h-4 animate-spin text-blue-500" />
                        <span className="ml-2 text-[10px] text-gray-500 font-medium">Loading more...</span>
                      </div>
                    )}

                    {!hasMore && filteredOptions?.length > 0 && (
                      <div className="text-center text-[10px] text-gray-400 py-1 italic hover:text-blue-600 transition-colors">
                        No more {type}s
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
};

export default SelectDropdown;
