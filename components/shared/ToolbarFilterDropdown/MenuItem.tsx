import React from "react";
import { IoChevronForward } from "react-icons/io5";

interface MenuItemProps {
  label: string;
  icon: React.ReactNode;
  children?: React.ReactNode;
  isActive: boolean;
  currentValue?: string;
  rightContent?: React.ReactNode;
  onMouseEnter: () => void;
  onClick: () => void;
}

const MenuItem = ({ 
  label, 
  icon, 
  children, 
  isActive, 
  currentValue, 
  rightContent, 
  onMouseEnter, 
  onClick 
}: MenuItemProps) => (
  <div className="relative" onMouseEnter={onMouseEnter}>
    <button
      onClick={onClick}
      className={`w-full px-3 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors group ${isActive ? "bg-gray-50" : ""}`}
    >
      <IoChevronForward className={`w-3.5 h-3.5 transition-colors sm:rotate-180 ${isActive ? "text-blue-600 rotate-90 sm:rotate-180" : "text-gray-400"}`} />
      <div className={`shrink-0 transition-colors ${isActive ? "text-blue-600" : "text-gray-500"}`}>
        {icon}
      </div>
      <span className={`text-sm flex-1 text-left whitespace-nowrap transition-colors ${isActive ? "text-blue-600 font-medium" : "text-gray-700"}`}>
        {label}
      </span>
      {rightContent}
      {currentValue && (
        <span className="text-[10px] font-medium text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded uppercase tracking-tight">
          {currentValue}
        </span>
      )}
    </button>
    {children}
  </div>
);

export default React.memo(MenuItem);
