"use client";

import React from "react";
import { LuSearch, LuPlus } from "react-icons/lu";
import { useRole } from "@/hooks/useRole";
import GuestsFilterDropdown from "./GuestsFilterDropdown";
import { GuestFilter } from "./types";

interface GuestsToolbarProps {
  searchQuery: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  filter: GuestFilter;
  onFilterChange: (filter: GuestFilter) => void;
  onInvite: () => void;
}

const GuestsToolbar = ({
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
  onInvite,
}: GuestsToolbarProps) => {
  const { isAdminOrOwner } = useRole();

  return (
    <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 px-4 lg:px-6 pt-4 lg:pt-0">
      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
        <div className="relative w-full sm:w-[320px] h-10">
          <LuSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search by name or email"
            value={searchQuery}
            onChange={onSearchChange}
            className="w-full h-full pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        <GuestsFilterDropdown filter={filter} onChange={onFilterChange} />
      </div>

      {/* Invite Guest (desktop) */}
      <button
        onClick={onInvite}
        disabled={!isAdminOrOwner}
        className={`hidden lg:flex h-10 px-4 rounded-lg text-white text-sm font-medium items-center justify-center gap-2 transition-colors whitespace-nowrap ${
          isAdminOrOwner
            ? "bg-blue-600 hover:bg-blue-700"
            : "bg-blue-400 cursor-not-allowed opacity-70"
        }`}
      >
        <LuPlus className="w-5 h-5" />
        <span>Invite Guest</span>
      </button>
    </div>
  );
};

export default GuestsToolbar;
