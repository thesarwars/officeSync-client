"use client";
import React from "react";
import { IoClose, IoDocument, IoImage } from "react-icons/io5";

export interface AttachedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
}

interface AttachmentPreviewProps {
  attachments: AttachedFile[];
  onRemove: (id: string) => void;
}

const AttachmentPreview = ({
  attachments,
  onRemove,
}: AttachmentPreviewProps) => {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) {
      return <IoImage className="w-4 h-4 text-blue-500" />;
    }
    return <IoDocument className="w-4 h-4 text-gray-500" />;
  };

  if (attachments?.length === 0) return null;

  return (
    <div className="border-t border-gray-200 p-3 bg-gray-50 rounded-md">
      <div className="flex flex-wrap gap-2">
        {attachments?.map((attachment) => (
          <div
            key={attachment?.id}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-md p-2 text-sm"
          >
            {getFileIcon(attachment?.type)}
            <div className="flex-1 min-w-0">
              <div className="truncate font-medium text-gray-900">
                {attachment?.name}
              </div>
              <div className="text-xs text-gray-500">
                {formatFileSize(attachment?.size)}
              </div>
            </div>
            <button
              onClick={() => onRemove(attachment?.id)}
              className="p-1 hover:bg-gray-100 rounded"
              title="Remove attachment"
            >
              <IoClose className="w-3 h-3 text-gray-400 hover:text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttachmentPreview;
