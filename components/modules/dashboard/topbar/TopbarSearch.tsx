"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import GlobalSearchResult from "../GlobalSearchResult";

export const TopbarSearch = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 600);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div 
      ref={searchBarRef}
      className="w-80 relative"
    >
      <div className="h-12 flex items-center gap-2 px-3.5 bg-white border border-gray-200 rounded-lg shadow-sm focus-within:ring-2 focus-within:ring-blue-100 transition-all">
        <Search size={20} className="text-gray-400" />
        <input
          type="text"
          placeholder="Search projects, tasks, members..."
          className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setShowSearchResults(true);
          }}
          onFocus={() => setShowSearchResults(true)}
        />
      </div>

      {showSearchResults && debouncedSearch && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50">
          <GlobalSearchResult 
            query={debouncedSearch} 
            onClose={() => setShowSearchResults(false)} 
          />
        </div>
      )}
    </div>
  );
};
