import React, { useState, memo } from "react";
import { FaCaretRight, FaCaretDown } from "react-icons/fa6";
import ActivityLogsComponent from "./ActivityLogsComponent";
import { ActivityLog } from "../../../../../types/ActivityLogs";
import { useInfiniteScroll } from "../../../../../hooks/useInfiniteScroll";
import { LoadingSpinner } from "../../../../ui/LoadingSpinner";

interface ActivityLogsSectionProps {
  activities: ActivityLog[];
  isLoading: boolean;
  isError: boolean;
  hasNext: boolean;
  onLoadMore: () => void;
  isLoadingMore: boolean;
}

const ActivityLogsSection = memo(({
  activities,
  isLoading,
  isError,
  hasNext,
  onLoadMore,
  isLoadingMore,
}: ActivityLogsSectionProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const { observerRef } = useInfiniteScroll({
    onLoadMore,
    hasMore: hasNext,
    isLoading: isLoading || isLoadingMore,
  });

  return (
    <div className="border-t border-gray-100">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-gray-900">Activity logs</span>
        {isOpen ? <FaCaretDown className="text-gray-500" /> : <FaCaretRight className="text-gray-500" />}
      </button>

      {isOpen && (
        <div className="animate-in fade-in slide-in-from-top-1 duration-200">
          {isLoading && !isLoadingMore && (
            <div className="flex justify-center py-8">
              <LoadingSpinner className="h-10" iconClassName="w-8 h-8 text-blue-600" />
            </div>
          )}

          {isError && (
            <div className="px-4 py-6 text-center text-sm text-red-500 bg-red-50 mx-4 mb-4 rounded-lg">
              Failed to load activity logs. Please try again.
            </div>
          )}

          {!isLoading && !isError && activities?.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-gray-500">
              No activity logs found for this {activities[0]?.entityType || 'item'}.
            </div>
          )}

          {!isLoading && !isError && activities?.length > 0 && (
            <ActivityLogsComponent
              activities={activities}
              isLoadingMore={isLoadingMore}
              observerRef={observerRef}
              hasMore={hasNext}
            />
          )}
        </div>
      )}
    </div>
  );
});

ActivityLogsSection.displayName = "ActivityLogsSection";

export default ActivityLogsSection;

