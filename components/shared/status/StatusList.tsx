import React from "react";
import DragDropList from "@/components/shared/DragDropList";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import NewStatusInput from "./NewStatusInput";
import { Status, IconOption } from "./types";

interface StatusListProps {
  statuses: Status[];
  filteredStatuses: Status[];
  isLoading: boolean;
  isError: boolean;
  showNewStatusInput: boolean;
  newStatusName: string;
  selectedColor: string;
  selectedIcon: string;
  isDropdownOpen: boolean;
  type: "color" | "icon";
  iconOptions: IconOption[];
  emptyMessage: string;
  onReorder: (reorderedStatuses: Status[]) => void;
  renderStatusItem: (status: Status) => React.ReactNode;
  onNameChange: (name: string) => void;
  onColorChange: (color: string) => void;
  onIconChange: (icon: string) => void;
  onToggleDropdown: () => void;
  onSaveNewStatus: () => void;
  onCancelNewStatus: () => void;
  isCreateLoading?: boolean;
  hasChanges?: boolean;
  isReorderSaving?: boolean;
  onSaveReorder?: () => void;
  onCancelReorder?: () => void;
}

const StatusList: React.FC<StatusListProps> = ({
  statuses,
  filteredStatuses,
  isLoading,
  isError,
  showNewStatusInput,
  newStatusName,
  selectedColor,
  selectedIcon,
  isDropdownOpen,
  type,
  iconOptions,
  emptyMessage,
  onReorder,
  renderStatusItem,
  onNameChange,
  onColorChange,
  onIconChange,
  onToggleDropdown,
  onSaveNewStatus,
  onCancelNewStatus,
  isCreateLoading = false,
  hasChanges = false,
  isReorderSaving = false,
  onSaveReorder,
  onCancelReorder,
}) => {
  if (isLoading && statuses.length === 0) {
    return <LoadingSpinner className="h-40" />;
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-40 text-red-500">
        Error loading data. Please try again.
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-4 min-h-[100px]">
      <div className="flex flex-col gap-2">
        {showNewStatusInput && (
          <NewStatusInput
            newStatusName={newStatusName}
            selectedColor={selectedColor}
            selectedIcon={selectedIcon}
            isDropdownOpen={isDropdownOpen}
            onNameChange={onNameChange}
            onColorChange={onColorChange}
            onIconChange={onIconChange}
            onToggleDropdown={onToggleDropdown}
            onSave={onSaveNewStatus}
            onCancel={onCancelNewStatus}
            type={type}
            iconOptions={iconOptions}
            isLoading={isCreateLoading}
          />
        )}

        {filteredStatuses.length === 0 && !showNewStatusInput ? (
          <div className="flex items-center justify-center h-40 text-gray-500 italic border border-dashed border-gray-200 rounded-lg">
            {emptyMessage}
          </div>
        ) : (
          <div className="relative">
            {isReorderSaving && (
              <div className="absolute inset-0 z-50 bg-white/20 backdrop-blur-[1px] cursor-not-allowed rounded-lg" />
            )}
            <DragDropList
              items={filteredStatuses}
              onReorder={onReorder}
              renderItem={renderStatusItem}
              className="gap-2"
              itemClassName="w-full h-[58px] rounded-lg border border-gray-200 bg-white px-4 flex items-center justify-between"
              disabled={isReorderSaving}
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-6">
        <button
          onClick={onCancelReorder}
          disabled={!hasChanges || isReorderSaving}
          className="px-6  h-10  rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          onClick={onSaveReorder}
          disabled={!hasChanges || isReorderSaving}
          className="flex-1 max-w-[120px] h-10 px-4 rounded-lg bg-blue-600 text-white flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors font-medium text-sm disabled:bg-blue-300 disabled:cursor-not-allowed"
        >
          {isReorderSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            "Save"
          )}
        </button>
      </div>
    </div>
  );
};

export default StatusList;
