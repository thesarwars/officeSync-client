"use client";
import React, { useState, useEffect, useRef } from "react";
import { LuSearch, LuPlus } from "react-icons/lu";
import { TiArrowSortedDown } from "react-icons/ti";
import { IoDownloadOutline } from "react-icons/io5";
import { FilterStatus } from "./types";
import { useRole } from "@/hooks/useRole";

interface MembersToolbarProps {
  searchQuery: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  filterStatus: FilterStatus;
  onFilterChange: (status: FilterStatus) => void;
  onExport: () => void;
  onInvite: () => void;
}

const MembersToolbar: React.FC<MembersToolbarProps> = ({
  searchQuery,
  onSearchChange,
  filterStatus,
  onFilterChange,
  onExport,
  onInvite,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { isAdminOrOwner } = useRole();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleStatusSelect = (status: FilterStatus) => {
    onFilterChange(status);
    setIsDropdownOpen(false);
  };

  return (
    <div className="w-full flex flex-col sm:flex-row lg:flex-col xl:flex-row justify-between gap-3 mb-6 px-4 lg:px-6 pt-4 lg:pt-0">
      <div className="flex flex-row gap-2 flex-1">
        {/* Search Input */}
        <div className="relative w-full sm:w-[320px] h-10">
          <LuSearch
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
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

        {/* Status Filter Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full sm:w-auto min-w-[73px] h-10 px-3.5 py-2.5 bg-gray-100 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-between hover:bg-gray-200 transition-colors"
          >
            <span>{filterStatus}</span>
            <TiArrowSortedDown className="w-4 h-4 ml-2" />
          </button>

          {isDropdownOpen && (
            <div className="absolute top-12 md:left-0 left-[-20px] w-full sm:w-auto min-w-[98px] bg-white border border-gray-200 rounded-lg shadow-lg z-10">
              {(["All", "Active", "Invited"] as FilterStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusSelect(status)}
                  className="w-full px-3.5 py-2 text-left text-sm text-gray-950 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
                >
                  {status}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Desktop Buttons */}
      <div className="hidden lg:flex items-center gap-2">
        <button
          onClick={onExport}
          className="h-10 px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
        >
          <IoDownloadOutline className="w-5 h-5" />
          <span>Export CSV</span>
        </button>

        <button
          onClick={onInvite}
          disabled={!isAdminOrOwner}
          className={`w-[100px] h-10 px-2.5 py-3.5 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
            isAdminOrOwner 
              ? "bg-blue-600 hover:bg-blue-700" 
              : "bg-blue-400 cursor-not-allowed opacity-70"
          }`}
        >
          <LuPlus className="w-5 h-5" />
          <span>Invite</span>
        </button>
      </div>

      {/* Mobile Export Button */}
      <div className="lg:hidden">
        <button
          onClick={onExport}
          className="w-full h-10 px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
        >
          <IoDownloadOutline className="w-5 h-5" />
          <span>Export CSV</span>
        </button>
      </div>
    </div>
  );
};

export default MembersToolbar;
