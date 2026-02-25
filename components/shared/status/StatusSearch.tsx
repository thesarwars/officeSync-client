import React from "react";
import { LuSearch } from "react-icons/lu";

interface StatusSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const StatusSearch: React.FC<StatusSearchProps> = ({ searchQuery, onSearchChange }) => {
  return (
    <div className="relative w-full sm:w-[320px] h-10">
      <LuSearch
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
        size={18}
      />
      <input
        type="text"
        placeholder="Filter by Name"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full h-full pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
      />
    </div>
  );
};

export default StatusSearch;
