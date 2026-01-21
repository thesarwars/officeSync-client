"use client";
import React from "react";
import Image from "next/image";
import moment from "moment";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FiEdit, FiDownload } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import AttachmentSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Attachment";
import ProjectStatusIcon from "@/components/shared/ProjectStatusIcon";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { ProjectUpdate, UpdateFile } from "@/types/Timeline/TimelineType";


interface ActivityFeedItemProps {
  update: ProjectUpdate;
  onEdit: (update: ProjectUpdate) => void;
  onDelete: (updateId: string) => void;
  onDownload: (file: UpdateFile) => void;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
}

const ActivityFeedItem: React.FC<ActivityFeedItemProps> = ({
  update,
  onEdit,
  onDelete,
  onDownload,
  activeDropdown,
  setActiveDropdown,
}) => {
  return (
    <div className="border border-gray-200 bg-[#f6f6f6] rounded-lg sm:p-5 p-3">
      <div className="flex justify-between mb-3">
        <p className="text-xs sm:text-sm text-gray-700 mb-3 sm:mb-4 whitespace-pre-wrap">
          {update?.body}
        </p>
        <div className="relative">
          <button
            onClick={() => setActiveDropdown(activeDropdown === update?.id ? null : update?.id)}
            className="p-1 hover:bg-gray-200 rounded transition-colors text-gray-600"
          >
            <BsThreeDotsVertical className="text-sm sm:text-base" />
          </button>

          {activeDropdown === update?.id && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setActiveDropdown(null)}
              />
              <div className="absolute right-0 mt-1 z-20 w-36 bg-white rounded-lg shadow-lg border border-gray-200 py-1 overflow-hidden">
                <button
                  onClick={() => onEdit(update)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <FiEdit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => onDelete(update?.id)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <AiOutlineDelete className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Attachment Files */}
      {update?.files?.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {update?.files?.map((file:UpdateFile) => (
            <button
              key={file?.id}
              onClick={() => onDownload(file)}
              className="flex items-center gap-2 bg-white px-2 py-1 rounded border border-gray-200 hover:bg-gray-50 transition-colors text-xs text-gray-600"
            >
              <AttachmentSVGComponent className="w-3 h-3" />
              <span className="max-w-[150px] truncate">{file?.originalName}</span>
              <FiDownload className="w-3 h-3 text-gray-400" />
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1.5 sm:gap-5 flex-wrap text-gray-500">
        <div className="flex items-center gap-1.5 sm:gap-5">
          <div className="flex items-center gap-2">
            <ProjectStatusIcon
              icon={update?.updateType?.icon}
              className="w-4 h-4 sm:w-5 sm:h-5"
              color={update?.updateType?.color}
            />
            <span
              className="text-xs sm:text-sm font-medium px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border"
              style={{
                backgroundColor: `${update?.updateType?.color}10`,
                borderColor: `${update?.updateType?.color}40`,
                color: update?.updateType?.color,
              }}
            >
              {update?.updateType?.name}
            </span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden shrink-0">
              {update?.author?.avatarUrl ? (
                <Image
                  src={update?.author?.avatarUrl}
                  alt={update?.author?.displayName}
                  width={24}
                  height={24}
                  className="object-cover"
                />
              ) : (
                <UserIconSVGComponent className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
              )}
            </div>
            <span className="text-xs sm:text-sm font-medium text-gray-700 whitespace-nowrap">
              {update?.author?.displayName}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-gray-400">•</span>
          <span className="text-xs sm:text-sm whitespace-nowrap">
            {moment(update?.createdAt).format("MMM D, YYYY")}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ActivityFeedItem;
