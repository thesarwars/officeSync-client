"use client";
import React, { useEffect, useState } from "react";
import useDebounce from "@/hooks/useDebounce";
import { IoCreateOutline, IoCloseCircle } from "react-icons/io5";
import { LuSearch } from "react-icons/lu";

interface EmailTopbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onNewEmail: () => void;
}

const EmailTopbar = ({
  searchQuery,
  onSearchChange,
  onNewEmail,
}: EmailTopbarProps) => {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const debouncedSearchQuery = useDebounce(localSearchQuery, 700);

  // Keep local state in sync with prop (e.g. if URL changes from outside)
  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  // Automatically trigger search when debounced value changes
  useEffect(() => {
    if (debouncedSearchQuery !== searchQuery && debouncedSearchQuery === localSearchQuery) {
      onSearchChange(debouncedSearchQuery);
    }
  }, [debouncedSearchQuery, onSearchChange, searchQuery, localSearchQuery]);

  const handleSearch = () => {
    // Force immediate search (e.g. for icon click)
    onSearchChange(localSearchQuery);
  };

  const handleClearSearch = () => {
    setLocalSearchQuery("");
    onSearchChange("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="flex items-center justify-between p-2 sm:p-4 bg-white border-b rounded-lg border-gray-200 gap-2">

          {/* Search Bar - Responsive width */}
      <div className="relative flex-1 sm:flex-none sm:w-64 md:w-80">
        <LuSearch
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer hover:text-blue-600 transition-colors"
          size={16}
          onClick={handleSearch}
        />
        <input
          type="text"
          placeholder="Search emails..."
          value={localSearchQuery}
          onChange={(e) => setLocalSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full h-9 sm:h-10 pl-9 sm:pl-10 pr-9 sm:pr-10 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 text-xs sm:text-sm"
        />

        {/* Clear Icon */}
        {localSearchQuery && (
          <IoCloseCircle
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors"
            size={18}
            onClick={handleClearSearch}
          />
        )}
      </div>
      {/* New Email Button - Icon only on mobile, full button on desktop */}
      <button
        onClick={onNewEmail}
        className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
      >
        <IoCreateOutline size={18} />
        <span className="hidden sm:inline">New Email</span>
      </button>

  
    </div>
  );
};

export default EmailTopbar;