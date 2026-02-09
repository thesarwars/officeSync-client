"use client";
import React, { useCallback } from "react";
import Image from "next/image";
import moment from "moment";
import { AiOutlineFile, AiOutlineDownload, AiOutlineEdit, AiOutlineDelete, AiOutlineCheck, AiOutlineClose, AiOutlineEye } from "react-icons/ai";
import { FaFilePdf, FaFileWord, FaFileExcel, FaFileArchive, FaFileVideo, FaFileAudio } from "react-icons/fa";
import { Loader2 } from "lucide-react";
import { FileItem } from "@/types/FileUpload/FileUploadType";
import AuthenticatedImage from "@/components/shared/AuthenticatedImage";
import { useRole } from "@/hooks/useRole";

interface FileCardProps {
  file: FileItem;
  isEditing: boolean;
  newName: string;
  setNewName: (name: string) => void;
  onRename: (id: string) => void;
  onDelete: (file: FileItem) => void;
  onDownload: (file: FileItem) => void;
  onView: (file: FileItem) => void;
  setEditingId: (id: string | null) => void;
  isRenaming: boolean;
  lastFileElementRef?: (node: HTMLDivElement) => void;
  hideView?: boolean;
}

const FileCard: React.FC<FileCardProps> = ({
  file,
  isEditing,
  newName,
  setNewName,
  onRename,
  onDelete,
  onDownload,
  onView,
  setEditingId,
  isRenaming,
  lastFileElementRef,
  hideView = false,
}) => {
  const { user, isAdminOrOwner, isMember } = useRole();
  const canManage = isAdminOrOwner || (isMember && user?.id === file?.uploader?.id);

  const isImage = file.type.startsWith("image/");

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = useCallback((mimeType: string) => {
    if (mimeType.startsWith("image/")) return null;
    if (mimeType === "application/pdf") return <FaFilePdf className="w-8 h-8 text-red-500" />;
    if (mimeType.includes("word") || mimeType.includes("document")) return <FaFileWord className="w-8 h-8 text-blue-500" />;
    if (mimeType.includes("sheet") || mimeType.includes("excel")) return <FaFileExcel className="w-8 h-8 text-green-500" />;
    if (mimeType.includes("video")) return <FaFileVideo className="w-8 h-8 text-purple-500" />;
    if (mimeType.includes("audio")) return <FaFileAudio className="w-8 h-8 text-orange-500" />;
    if (mimeType.includes("zip") || mimeType.includes("rar") || mimeType.includes("compressed")) return <FaFileArchive className="w-8 h-8 text-yellow-600" />;
    return <AiOutlineFile className="w-8 h-8 text-gray-400" />;
  }, []);

  const getInitials = useCallback((name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, []);

  return (
    <div
      ref={lastFileElementRef}
      className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-all duration-200 min-w-[320px] sm:min-w-[480px]"
    >
      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 w-full">
     
        {/* File Icon/Thumbnail */}
        <div 
          className="flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-lg overflow-hidden flex items-center justify-center border border-gray-200 shadow-sm relative cursor-pointer"
          onClick={() => onView(file)}
        >
          {isImage ? (
            <AuthenticatedImage
              id={file?.id}
              alt={file?.name}
              fill
              className="object-cover hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full">
              {getFileIcon(file?.type)}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="flex-1 min-w-0 px-2 sm:px-3 py-1.5 text-xs sm:text-sm border border-blue-500 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onRename(file?.id)}
                  disabled={isRenaming}
                  className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isRenaming ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <AiOutlineCheck className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <AiOutlineClose className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <h3 className="text-xs sm:text-sm font-semibold text-gray-900 truncate mb-1" title={file?.name}>
                {file?.name}
              </h3>
              <div className="flex items-center gap-2 text-[10px] sm:text-xs text-gray-500">
                <span className="font-medium uppercase bg-gray-200 px-1.5 py-0.5 rounded">
                  {file?.type.split("/")[1] || "file"}
                </span>
                <span>•</span>
                <span>{formatFileSize(file?.size)}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Action Buttons & Uploader */}
      <div className="flex items-center justify-between w-full sm:w-auto gap-2 ml-auto">
        <div className="hidden md:flex items-center gap-2 px-3">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs font-semibold overflow-hidden">
            {file?.uploader?.avatarUrl ? (
              <Image src={file?.uploader?.avatarUrl} alt={file?.uploader?.displayName} fill className="object-cover" unoptimized />
            ) : (
              getInitials(file?.uploader?.displayName || "Unknown User")
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-medium text-gray-700 truncate max-w-[80px]">
              {file?.uploader?.displayName || "Unknown User"}
            </span>
            <span className="text-[10px] text-gray-500">{moment(file?.createdAt).format("MMM D")}</span>
          </div>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1 bg-white p-1 rounded-lg border border-gray-200 ml-auto">
          {!hideView && (
            <button
              onClick={() => onView(file)}
              className="p-1.5 sm:p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
              title="View"
            >
              <AiOutlineEye className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}
          <button
            onClick={() => onDownload(file)}
            className="p-1.5 sm:p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            title="Download"
          >
            <AiOutlineDownload className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          {canManage && (
            <>
              <button
                onClick={() => {
                  setEditingId(file?.id);
                  setNewName(file?.name);
                }}
                className="p-1.5 sm:p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                title="Rename"
              >
                <AiOutlineEdit className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => onDelete(file)}
                className="p-1.5 sm:p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                title="Delete"
              >
                <AiOutlineDelete className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileCard;
