/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, memo } from "react";
import EmptyStateComponent from "@/components/shared/EmptyStateComponent";
import ErrorStateComponent from "@/components/shared/ErrorStateComponent";
import AttachmentSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Attachment";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ProjectUpdate, TimelineEvent, UpdateFile } from "@/types/Timeline/TimelineType";
import TimelineEventItem from "./TimelineEventItem";



interface ActivityFeedListProps {
  events: TimelineEvent[];
  isLoading: boolean;
  error: { data?: { message?: string } } | null;
  onRetry: () => void;
  onEditUpdate: (update: ProjectUpdate) => void;
  onDeleteUpdate: (updateId: string) => void;
  onDownloadFile: (file: UpdateFile) => void;
  onEditNote: (note: any) => void;
  onDeleteNote: (id: string) => void;
  onDeleteTask: (id: string) => void;
  observerRef?: React.RefObject<HTMLDivElement | null>;
  isLoadingMore?: boolean;
  hasMore?: boolean;
}

const ActivityFeedItemSkeleton = () => (
  <div className="border border-gray-200 bg-white rounded-lg sm:p-5 p-3 space-y-4 animate-pulse">
    <div className="flex justify-between items-start">
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-gray-100 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
      </div>
      <div className="w-6 h-6 bg-gray-50 rounded" />
    </div>
    <div className="flex items-center gap-4 pt-2">
      <div className="h-4 bg-gray-50 rounded-full w-24" />
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 bg-gray-50 rounded-full" />
        <div className="h-3 bg-gray-50 rounded w-16" />
      </div>
      <div className="h-3 bg-gray-50 rounded w-20" />
    </div>
  </div>
);

const ActivityFeedList = memo<ActivityFeedListProps>(({
  events,
  isLoading,
  error,
  onRetry,
  onEditUpdate,
  onDeleteUpdate,
  onDownloadFile,
  onEditNote,
  onDeleteNote,
  onDeleteTask,
  observerRef,
  isLoadingMore,
  hasMore,
}) => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <ActivityFeedItemSkeleton />
        <ActivityFeedItemSkeleton />
        <ActivityFeedItemSkeleton />
      </div>
    );
  }

  if (error) {
    return <ErrorStateComponent onRetry={onRetry} />;
  }

  if (events.length === 0) {
    return (
      <EmptyStateComponent
        title="No activities yet"
        message="Keep working on the project to see your activity timeline here."
        icon={<AttachmentSVGComponent className="w-10 h-10" />}
      />
    );
  }

  return (
    <div className="space-y-4">
      {events?.map((event) => (
        <TimelineEventItem
          key={event?.id}
          event={event}
          onEditUpdate={onEditUpdate}
          onDeleteUpdate={onDeleteUpdate}
          onDownloadFile={onDownloadFile}
          onEditNote={onEditNote}
          onDeleteNote={onDeleteNote}
          onDeleteTask={onDeleteTask}
          isDropdownOpen={activeDropdown === event.id}
          setActiveDropdown={setActiveDropdown}
        />
      ))}
      
      {/* Infinite scroll sentinel */}
      {hasMore && observerRef && <div ref={observerRef} className="h-1" />}
      
      {/* Loading indicator for infinite scroll */}
      {isLoadingMore && hasMore && (
        <div className="flex items-center justify-center py-4">
          <LoadingSpinner className="h-auto" iconClassName="w-6 h-6 text-blue-600" />
          <span className="ml-2 text-sm text-gray-500">Loading more...</span>
        </div>
      )}

      {/* End of list message */}
      {!hasMore && events?.length > 0 && (
        <div className="flex items-center justify-center py-6 text-gray-500 text-sm italic">
          No more activities
        </div>
      )}
    </div>
  );
});

ActivityFeedList.displayName = "ActivityFeedList";

export default ActivityFeedList;
