"use client";
import React from "react";
import { IoCreateOutline } from "react-icons/io5";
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
  return (
    <div className="flex items-center justify-between p-2 sm:p-4 bg-white border-b rounded-lg border-gray-200 gap-2">
      {/* New Email Button - Icon only on mobile, full button on desktop */}
      <button
        onClick={onNewEmail}
        className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
      >
        <IoCreateOutline size={18} />
        <span className="hidden sm:inline">New Email</span>
      </button>

      {/* Search Bar - Responsive width */}
      <div className="relative flex-1 sm:flex-none sm:w-64 md:w-80">
        <LuSearch
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          size={16}
        />
        <input
          type="text"
          placeholder="Search emails..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full h-9 sm:h-10 pl-9 sm:pl-10 pr-3 sm:pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 text-xs sm:text-sm"
        />
      </div>
    </div>
  );
};

export default EmailTopbar;
