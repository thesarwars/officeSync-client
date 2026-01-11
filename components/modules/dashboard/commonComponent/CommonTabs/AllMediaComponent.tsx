"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import MessageSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Message";
import { 
  AiOutlineFile, 
  AiOutlineDownload, 
  AiOutlineEdit, 
  AiOutlineDelete, 
  AiOutlineCheck, 
  AiOutlineClose 
} from "react-icons/ai";
import { 
  FaFilePdf, 
  FaFileWord, 
  FaFileExcel, 
  FaFileArchive, 
  FaFileVideo, 
  FaFileAudio 
} from "react-icons/fa";
import moment from "moment";
import { 
  useListFilesQuery, 
  useRenameFileMutation, 
  useDeleteFileMutation, 
  useLazyDownloadFileQuery 
} from "@/lib/api/fileApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { AllMediaComponentProps, FileItem, RawFile } from "@/types/FileUpload/FileUploadType";



const AllMediaComponent: React.FC<AllMediaComponentProps> = ({
  entityId,
  entityType,
}) => {
  const [page, setPage] = useState(1);
  const [allFiles, setAllFiles] = useState<FileItem[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const scrollObserver = useRef<IntersectionObserver | null>(null);

  // Detect context changes during render (matching EmailSidebar pattern)
  const contextKey = `${entityId}-${entityType}`;
  const prevContextRef = useRef(contextKey);
  const shouldReset = prevContextRef.current !== contextKey;

  if (shouldReset) {
    prevContextRef.current = contextKey;
  }

  const { data, isLoading, isFetching, error } = useListFilesQuery({
    projectId: entityType === "project" ? entityId : undefined,
    taskId: entityType === "task" ? entityId : undefined,
    source: entityType,
    page,
    limit: 20,
  });

  const [renameFile, { isLoading: isRenaming }] = useRenameFileMutation();
  const [deleteFile, { isLoading: isDeleting }] = useDeleteFileMutation();
  const [triggerDownload] = useLazyDownloadFileQuery();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<FileItem | null>(null);

  // Consolidated data handling effect (resolves cascading render lint error)
  useEffect(() => {
    if (!data?.files) return;

    const files_raw = (data?.files as RawFile[]) || [];
    const newFiles: FileItem[] = files_raw.map((file) => ({
      id: file.id,
      name: file.originalName || file.name || "Unknown",
      url: file.url,
      size: file.sizeBytes || file.size || 0,
      type: file.mimeType || file.type || "",
      createdAt: file.createdAt,
      uploader: file.uploader,
    }));

    if (shouldReset || page === 1) {
      setAllFiles(newFiles);
      if (shouldReset && page !== 1) {
        setPage(1);
      }
      setHasMore(newFiles.length === 20);
    } else {
      setAllFiles((prev) => {
        // Avoid duplicates
        const uniqueNewFiles = newFiles.filter(
          (nf) => !prev.some((p) => p.id === nf.id)
        );
        return [...prev, ...uniqueNewFiles];
      });
      setHasMore(newFiles.length === 20);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, page]);

  const lastFileElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoading || isFetching) return;
      if (scrollObserver.current) scrollObserver.current.disconnect();

      scrollObserver.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetching) {
          setPage((prev) => prev + 1);
        }
      });

      if (node) scrollObserver.current.observe(node);
    },
    [isLoading, isFetching, hasMore]
  );

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = useCallback((mimeType: string) => {
    if (mimeType.startsWith("image/")) return null;
    if (mimeType === "application/pdf") 
      return <FaFilePdf className="w-8 h-8 text-red-500" />;
    if (mimeType.includes("word") || mimeType.includes("document")) 
      return <FaFileWord className="w-8 h-8 text-blue-500" />;
    if (mimeType.includes("sheet") || mimeType.includes("excel")) 
      return <FaFileExcel className="w-8 h-8 text-green-500" />;
    if (mimeType.includes("video")) 
      return <FaFileVideo className="w-8 h-8 text-purple-500" />;
    if (mimeType.includes("audio")) 
      return <FaFileAudio className="w-8 h-8 text-orange-500" />;
    if (mimeType.includes("zip") || mimeType.includes("rar") || mimeType.includes("compressed")) 
      return <FaFileArchive className="w-8 h-8 text-yellow-600" />;
    return <AiOutlineFile className="w-8 h-8 text-gray-400" />;
  }, []);

  const getInitials = useCallback((name: string) => {
    return name
      .split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, []);

  const handleDownload = async (file: FileItem) => {
    try {
      const response = await triggerDownload(file.id).unwrap();
      const blob = new Blob([response]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", file.name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("File downloaded successfully");
    } catch (err) {
      toast.error("Failed to download file");
      console.error(err);
    }
  };

  const onRename = async (id: string) => {
    if (!newName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    try {
      await renameFile({ id, originalName: newName }).unwrap();
      toast.success("File renamed successfully");
      setEditingId(null);
    } catch (err) {
      toast.error("Failed to rename file");
      console.error(err);
    }
  };

  const onDeleteConfirm = async () => {
    if (!fileToDelete) return;
    try {
      await deleteFile(fileToDelete.id).unwrap();
      toast.success("File deleted successfully");
      setDeleteModalOpen(false);
      setFileToDelete(null);
    } catch (err) {
      toast.error("Failed to delete file");
      console.error(err);
    }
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

  if (!allFiles || allFiles.length === 0) {
    if (isLoading) {
      return (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      );
    }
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
    <div className="bg-white p-4 sm:p-6">
      <div className="space-y-3">
        {allFiles?.map((file: FileItem, index: number) => {
          const isImage = file.type.startsWith("image/");
          const isEditing = editingId === file.id;

          return (
            <div
              key={file?.id}
              ref={index === allFiles.length - 1 ? lastFileElementRef : null}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 w-full">
                {/* File Icon/Thumbnail */}
                <div className="flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-lg overflow-hidden flex items-center justify-center border border-gray-200 shadow-sm relative">
                {isImage ? (
                  <Image
                    src={file?.url}
                    alt={file?.name}
                    fill
                    className="object-cover hover:scale-110 transition-transform duration-300"
                    unoptimized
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
                            {isRenaming ? (
                              <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                            ) : (
                              <AiOutlineCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                            )}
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
                {/* Mobile Uploader (optional, or just keep hidden md:flex) */}
                <div className="hidden md:flex items-center gap-2 px-3">
                  <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs font-semibold overflow-hidden">
                    {file?.uploader?.avatarUrl ? (
                      <Image
                        src={file?.uploader?.avatarUrl}
                        alt={file?.uploader?.displayName}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      getInitials(file?.uploader?.displayName || "Unknown User")
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-medium text-gray-700 truncate max-w-[80px]">
                      {file?.uploader?.displayName || "Unknown User"}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {moment(file?.createdAt).format("MMM D")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 sm:gap-1 bg-white p-1 rounded-lg border border-gray-200 ml-auto">
                  <button
                    onClick={() => handleDownload(file)}
                    className="p-1.5 sm:p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    title="Download"
                  >
                    <AiOutlineDownload className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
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
                    onClick={() => {
                      setFileToDelete(file);
                      setDeleteModalOpen(true);
                    }}
                    className="p-1.5 sm:p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="Delete"
                  >
                    <AiOutlineDelete className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isFetching && page > 1 && (
        <div className="flex justify-center py-4">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      )}

      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={onDeleteConfirm}
        isLoading={isDeleting}
        title="Delete File"
        message={`Are you sure you want to delete "${fileToDelete?.name}"? This action cannot be undone.`}
      />
    </div>
  );
};

export default AllMediaComponent;