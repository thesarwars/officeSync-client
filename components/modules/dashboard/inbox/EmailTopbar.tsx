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
    <div className="flex items-center justify-between p-4 bg-white border-b rounded-lg border-gray-200">
      {/* New Email Button */}
      <button
        onClick={onNewEmail}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <IoCreateOutline size={18} />
        New Email
      </button>

      {/* Search Bar */}
      <div className="relative w-80">
        <LuSearch
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          size={18}
        />
        <input
          type="text"
          placeholder="Search emails..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full h-10 pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 text-sm"
        />
      </div>
    </div>
  );
};

export default EmailTopbar;
