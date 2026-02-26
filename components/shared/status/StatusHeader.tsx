import React from "react";
import { LuPlus } from "react-icons/lu";

interface StatusHeaderProps {
  title: string;
  onNewStatusClick: () => void;
}

const StatusHeader: React.FC<StatusHeaderProps> = ({ title, onNewStatusClick }) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
      <h1 className="text-[20px] font-medium text-gray-950">
        {title}
      </h1>
      <button
        onClick={onNewStatusClick}
        className="flex w-[135px] h-10 px-3 py-2 rounded-lg bg-blue-600 text-white items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
      >
        <LuPlus size={18} />
        <span className="text-sm font-medium">New Status</span>
      </button>
    </div>
  );
};

export default StatusHeader;
