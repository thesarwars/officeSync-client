"use client";
import React from "react";
import Image from "next/image";
import { useGetProjectFilesQuery } from "@/lib/api/projectsApi";
import { useGetTaskFilesQuery } from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import MessageSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Message";
import { AiOutlineFile, AiOutlineDownload } from "react-icons/ai";
import moment from "moment";

interface FileItem {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  createdAt: string;
}

interface AllMediaComponentProps {
  entityId: string;
  entityType: "project" | "task";
}

const AllMediaComponent: React.FC<AllMediaComponentProps> = ({
  entityId,
  entityType,
}) => {
  // Queries
  const {
    data: projectFiles,
    isLoading: isProjectLoading,
    error: projectError,
  } = useGetProjectFilesQuery(entityId, { skip: entityType !== "project" });

  const {
    data: taskFiles,
    isLoading: isTaskLoading,
    error: taskError,
  } = useGetTaskFilesQuery(entityId, { skip: entityType !== "task" });

  const files = entityType === "project" ? projectFiles : taskFiles;
  const isLoading = entityType === "project" ? isProjectLoading : isTaskLoading;
  const error = entityType === "project" ? projectError : taskError;

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-red-500">
        <p>Error loading media. Please try again later.</p>
      </div>
    );
  }

  if (!files || files.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="flex justify-center mb-4">
          <MessageSVGComponent />
        </div>
        <p>No media to display</p>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4">
        {files.map((file: FileItem) => {
          const isImage = file.type.startsWith("image/");
          return (
            <div
              key={file.id}
              className="group relative bg-gray-50 rounded-lg border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="aspect-square relative flex items-center justify-center bg-gray-100">
                {isImage ? (
                  <Image
                    src={file.url}
                    alt={file.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <AiOutlineFile className="w-12 h-12 text-gray-400" />
                )}
                
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <a
                    href={file.url}
                    download
                    className="p-2 bg-white rounded-full text-gray-900 hover:bg-gray-100 transition-colors"
                  >
                    <AiOutlineDownload className="w-5 h-5" />
                  </a>
                </div>
              </div>
              
              <div className="p-3">
                <p className="text-sm font-medium text-gray-900 truncate" title={file.name}>
                  {file.name}
                </p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-500">{formatFileSize(file.size)}</span>
                  <span className="text-xs text-gray-500">
                    {moment(file.createdAt).format("MMM D")}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AllMediaComponent;
