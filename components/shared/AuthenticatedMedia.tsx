"use client";
import React, { useEffect } from "react";
import { useViewFileQuery, useGetFileDataByIdQuery } from "@/lib/api/fileApi";
import { Loader2, Volume2, Play } from "lucide-react";

interface AuthenticatedMediaProps {
  id: string;
  className?: string;
}

const AuthenticatedMedia: React.FC<AuthenticatedMediaProps> = ({ id, className = "" }) => {
  const { data: fileData, isLoading: isLoadingMeta } = useGetFileDataByIdQuery(id);
  const { data: blobData, isLoading: isLoadingBlob, isError } = useViewFileQuery(id);

  const [objectUrl, setObjectUrl] = React.useState<string | null>(null);

  // Manage object URL lifecycle
  useEffect(() => {
    let active = true;

    if (blobData) {
      const url = URL.createObjectURL(blobData as Blob);

      // Use a microtask to avoid cascading render warning and ensure lifecycle stability
      Promise.resolve().then(() => {
        if (active) setObjectUrl(url);
      });

      return () => {
        active = false;
        URL.revokeObjectURL(url);
        setObjectUrl(null);
      };
    }
  }, [blobData]);

  const isLoading = isLoadingMeta || isLoadingBlob;
  const mimeType = fileData?.mimeType || "";
  const isAudio = mimeType.startsWith("audio/");
  const isVideo = mimeType.startsWith("video/") || mimeType === "image/gif";

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 rounded-lg p-4 ${className}`}>
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (isError || !objectUrl) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 rounded-lg p-4 ${className}`}>
        <p className="text-xs text-gray-500">Failed to load media</p>
      </div>
    );
  }

  if (isAudio) {
    return (
      <div className={`bg-gray-50 rounded-lg p-3 ${className}`}>
        <div className="flex items-center gap-2 mb-2">
          <Volume2 className="w-4 h-4 text-gray-600" />
          <span className="text-xs text-gray-700 font-medium truncate">
            {fileData?.originalName}
          </span>
        </div>
        <audio 
          controls 
          className="w-full h-8"
          style={{ maxWidth: '100%' }}
        >
          <source src={objectUrl} type={mimeType} />
          Your browser does not support the audio element.
        </audio>
      </div>
    );
  }

  if (isVideo) {
    return (
      <div className={`bg-black rounded-lg overflow-hidden ${className}`}>
        <video 
          controls 
          className="w-full max-h-[300px] object-contain"
          preload="metadata"
        >
          <source src={objectUrl} type={mimeType} />
          Your browser does not support the video element.
        </video>
        {fileData?.originalName && (
          <div className="bg-gray-900/80 px-3 py-1.5 flex items-center gap-2">
            <Play className="w-3 h-3 text-white" />
            <span className="text-xs text-white truncate">{fileData?.originalName}</span>
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default AuthenticatedMedia;
