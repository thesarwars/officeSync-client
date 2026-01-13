"use client";
import React, { useState } from "react";
import EmptyStateComponent from "@/components/shared/EmptyStateComponent";
import ErrorStateComponent from "@/components/shared/ErrorStateComponent";
import AttachmentSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Attachment";
import ActivityFeedItem from "./ActivityFeedItem";

import { ProjectUpdate, UpdateFile } from "../AllActivitiesComponent";

interface ActivityFeedListProps {
  updates: ProjectUpdate[];
  isLoading: boolean;
  error: { data?: { message?: string } } | null;
  onRetry: () => void;
  onEditUpdate: (update: ProjectUpdate) => void;
  onDeleteUpdate: (updateId: string) => void;
  onDownloadFile: (file: UpdateFile) => void;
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

const ActivityFeedList: React.FC<ActivityFeedListProps> = ({
  updates,
  isLoading,
  error,
  onRetry,
  onEditUpdate,
  onDeleteUpdate,
  onDownloadFile,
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

  if (updates.length === 0) {
    return (
      <EmptyStateComponent
        title="No updates yet"
        message="Post your first project update using the input below."
        icon={<AttachmentSVGComponent className="w-10 h-10" />}
      />
    );
  }

  return (
    <div className="space-y-4">
      {updates.map((update) => (
        <ActivityFeedItem
          key={update.id}
          update={update}
          onEdit={onEditUpdate}
          onDelete={onDeleteUpdate}
          onDownload={onDownloadFile}
          activeDropdown={activeDropdown}
          setActiveDropdown={setActiveDropdown}
        />
      ))}
    </div>
  );
};

export default ActivityFeedList;
