import React from "react";
import { MdClose } from "react-icons/md";
import { StatusOption } from "./ToolbarFilterDropdown";

interface FilterTagsProps {
    currentStatus?: string;
    onStatusRemove?: () => void;
    currentPriority?: string;
    onPriorityRemove?: () => void;
    currentProject?: string;
    onProjectRemove?: () => void;
    projectName?: string;
    isDeleted?: boolean;
    onDeletedRemove?: () => void;
    statuses?: StatusOption[];
    isTask?: boolean;
    className?: string;
}

const FilterTag = ({ label, onRemove, color }: { label: string; onRemove: () => void; color?: string }) => (
    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 shadow-sm animate-in fade-in zoom-in-95 duration-200">
        <button
            type="button"
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRemove();
            }}
            className="p-0.5 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-red-500 focus:outline-none"
        >
            <MdClose className="w-3.5 h-3.5" />
        </button>
        {color && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />}
        <span className="truncate max-w-[200px]">{label}</span>
    </div>
);

const FilterTags = ({
    currentStatus = "All",
    onStatusRemove,
    currentPriority = "All",
    onPriorityRemove,
    currentProject = "All",
    onProjectRemove,
    projectName,
    isDeleted = false,
    onDeletedRemove,
    statuses = [],
    isTask = false,
    className = "",
}: FilterTagsProps) => {
    const hasActiveFilters =
        currentStatus !== "All" ||
        currentPriority !== "All" ||
        (isTask && currentProject !== "All") ||
        isDeleted;

    if (!hasActiveFilters) return null;

    const handleClearAll = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onStatusRemove?.();
        onPriorityRemove?.();
        if (isTask) onProjectRemove?.();
        onDeletedRemove?.();
    };

    const activeStatus = statuses.find(s => s.name === currentStatus);

    return (
        <div className={`flex items-center gap-2 flex-wrap min-w-0 ${className}`}>
            {currentStatus !== "All" && (
                <FilterTag
                    label={`Status: ${currentStatus}`}
                    onRemove={() => onStatusRemove?.()}
                    color={activeStatus?.color}
                />
            )}
            {currentPriority !== "All" && (
                <FilterTag
                    label={`Priority: ${currentPriority}`}
                    onRemove={() => onPriorityRemove?.()}
                />
            )}
            {isTask && currentProject !== "All" && (
                <FilterTag
                    label={`Project: ${projectName || (currentProject.length > 20 ? "Loading..." : currentProject)}`}
                    onRemove={() => onProjectRemove?.()}
                />
            )}
            {isDeleted && (
                <FilterTag
                    label={isTask ? "Archived Tasks" : "Archived Projects"}
                    onRemove={() => onDeletedRemove?.()}
                />
            )}

            {/* Clear All Link */}
            <button
                type="button"
                onClick={handleClearAll}
                className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 font-medium px-2 py-1 transition-colors border border-gray-200 rounded-lg"
            >
                Clear All
            </button>
        </div>
    );
};

export default FilterTags;
