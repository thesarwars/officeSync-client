"use client";
import React from "react";
import { useGetFileDataByIdQuery } from "@/lib/api/fileApi";
import AuthenticatedImage from "./AuthenticatedImage";
import AuthenticatedMedia from "./AuthenticatedMedia";
import AuthenticatedFile from "./AuthenticatedFile";

interface AttachmentRendererProps {
  fileId: string;
  onPreview?: () => void;
  className?: string;
}

const AttachmentRenderer: React.FC<AttachmentRendererProps> = ({ 
  fileId, 
  onPreview,
  className = ""
}) => {
  const { data: fileData, isLoading } = useGetFileDataByIdQuery(fileId);

  if (isLoading) {
    return (
      <div className={`rounded-lg overflow-hidden border border-black/5 bg-black/5 ${className}`}>
        <div className="relative w-full h-[110px] sm:h-[120px] flex items-center justify-center">
          <div className="animate-pulse text-gray-400 text-xs">Loading...</div>
        </div>
        <div className="h-[32px] sm:h-[36px] bg-white border-t border-black/5 p-2 flex items-center gap-2">
           <div className="w-3 h-3 sm:w-4 sm:h-4 bg-gray-100 rounded animate-pulse" />
           <div className="h-2 w-20 sm:h-3 sm:w-24 bg-gray-50 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  const mimeType = fileData?.mimeType || "";
  const fileName = fileData?.originalName || "";
  
  // Determine file type
  const isImage = mimeType.startsWith("image/") && !mimeType.includes("gif");
  const isAudio = mimeType.startsWith("audio/");
  const isVideo = mimeType.startsWith("video/") || mimeType === "image/gif";
  const isMedia = isAudio || isVideo;

  if (isImage) {
    return (
      <div 
        className={`rounded-lg overflow-hidden border border-black/5 bg-black/5 cursor-pointer transition-all hover:ring-2 hover:ring-blue-500/20 ${className}`}
        onClick={onPreview}
      >
        <div className="relative w-full h-[110px] sm:h-[120px]">
          <AuthenticatedImage 
            id={fileId}
            alt={fileName}
            fill={true}
            className="object-cover"
          />
        </div>
        <AuthenticatedFile 
          id={fileId} 
          showDownloadIcon={false}
          className="border-none bg-white p-2"
        />
      </div>
    );
  }

  if (isMedia) {
    return (
      <div className={`rounded-lg overflow-hidden border border-black/5 ${className}`}>
        <AuthenticatedMedia id={fileId} />
        <div onClick={onPreview} className="cursor-pointer">
          <AuthenticatedFile 
            id={fileId} 
            showDownloadIcon={true}
            className="border-none bg-white p-2 border-t border-black/5"
          />
        </div>
      </div>
    );
  }

  // Default: just show file info with download
  return (
    <div 
      className={`rounded-lg overflow-hidden border border-black/5 bg-gray-50 cursor-pointer transition-all hover:ring-2 hover:ring-blue-500/20 ${className}`}
      onClick={onPreview}
    >
      <AuthenticatedFile 
        id={fileId} 
        showDownloadIcon={true}
        className="border-none bg-white p-3 pointer-events-none"
      />
    </div>
  );
};

export default AttachmentRenderer;
