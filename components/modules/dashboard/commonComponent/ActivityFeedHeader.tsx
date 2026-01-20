"use client";
import React from "react";
import { useGetLibraryIcon } from "@/hooks/useIcon";
import { ProjectLabel } from "@/types/projects/Projects";

interface ActiveLabel {
  id: string;
  label?: ProjectLabel;
  isActive: boolean;
}

interface ActivityHeaderProps {
  title: string;
  systemLabels: ProjectLabel[];
  activeLabels: ActiveLabel[];
  onToggle: (labelId: string, labelName: string) => void;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  togglingLabelId?: string | null;
}

const LabelSkeleton = () => (
  <div className="flex items-center gap-2 animate-pulse overflow-hidden">
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <div key={i} className="sm:w-10 sm:h-10 w-8 h-8 rounded-full bg-gray-100 flex-shrink-0" />
    ))}
  </div>
);

const LabelItem = ({ 
  label, 
  isActive, 
  onToggle,
  isToggling
}: { 
  label: ProjectLabel; 
  isActive: boolean; 
  onToggle: (id: string, name: string) => void;
  isToggling?: boolean;
}) => {
  const Icon = useGetLibraryIcon(label?.icon);

  return (
    <div className="relative group flex-shrink-0">
      <button
        disabled={isToggling}
        onClick={() => onToggle(label?.id, label?.name)}
        className={`sm:p-2 p-1 rounded-full border transition-all duration-200 flex items-center justify-center sm:w-10 sm:h-10 w-8 h-8 ${
          isActive
            ? "border-transparent"
            : "border-gray-200 hover:bg-gray-100 bg-white"
        } ${isToggling ? "opacity-70 cursor-not-allowed" : ""}`}
        style={{
          backgroundColor: isActive ? label?.color : "transparent",
        }}
      >
        {isToggling ? (
             <div className="flex items-center justify-center">
                <div className={`sm:h-5 sm:w-5 h-4 w-4 animate-spin rounded-full border-2 border-solid ${isActive ? "border-white/30 border-t-white" : "border-gray-300 border-t-gray-600"}`} />
             </div>
        ) : Icon ? (
          React.createElement(Icon, {
            className: "sm:w-5 sm:h-5 w-4 h-4 transition-colors",
            color: isActive ? "white" :  "#71717A"
          })
        ) : (
          <div className="w-1 h-1 bg-gray-400 rounded-full" />
        )}
      </button>

      {/* Custom Tooltip (Bottom) */}
      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none whitespace-nowrap z-[9999] shadow-lg">
        <div className="relative">
          {label?.name}
          {/* Arrow pointing up */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-gray-900" />
        </div>
      </div>
    </div>
  );
};

const ActivityFeedHeader: React.FC<ActivityHeaderProps> = ({
  title,
  systemLabels,
  activeLabels,
  onToggle,
  isLoading,
  isError,
  refetch,
  togglingLabelId
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center gap-4 mb-4 flex-wrap max-w-full">
        <h2 className="text-xl font-semibold shrink-0">{title}</h2>
        <LabelSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <h2 className="text-xl font-semibold">{title}</h2>
        <div className="flex items-center gap-2 text-red-500 text-sm">
          <span>Failed to load labels</span>
          <button 
            onClick={refetch}
            className="underline hover:text-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (systemLabels.length === 0) {
    return (
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <h2 className="text-xl font-semibold">{title}</h2>
        <span className="text-gray-400 text-sm italic">No labels available in settings</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6 mb-4 max-w-full">
      <h2 className="text-xl font-semibold shrink-0">{title}</h2>
      
      {/* Scrollable Container with space for tooltips */}
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-10 -mb-10 px-8 -mx-8 flex-1 mask-linear-gradient-right">
        {systemLabels?.map((label) => {
          const isActive = activeLabels?.some(
            (al: ActiveLabel) => (al.label?.id === label.id || al.id === label.id) && al.isActive
          );

          return (
            <LabelItem 
              key={label?.id} 
              label={label} 
              isActive={isActive} 
              onToggle={onToggle} 
              isToggling={togglingLabelId === label.id}
            />
          );
        })}
      </div>
    </div>
  );
};

export default ActivityFeedHeader;
