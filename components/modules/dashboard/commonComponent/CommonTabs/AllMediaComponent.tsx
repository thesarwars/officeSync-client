/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, useCallback } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import MessageSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Message";
import { 
  useRenameFileMutation, 
  useDeleteFileMutation, 
  useLazyDownloadFileQuery 
} from "@/lib/api/fileApi";
import { useGetProjectFilesQuery } from "@/lib/api/projectsApi";
import { useGetTaskFilesQuery } from "@/lib/api/tasksApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import FilePreviewModal from "@/components/shared/FilePreviewModal";
import FileCard from "./AllMediaComponent/FileCard";
import { AllMediaComponentProps, FileItem, RawFile } from "@/types/FileUpload/FileUploadType";



const AllMediaComponent: React.FC<AllMediaComponentProps> = ({
  entityId,
  entityType,
}) => {
  const [page, setPage] = useState(1);
  const [prevContext, setPrevContext] = useState(`${entityId}-${entityType}`);
  const PAGE_SIZE = 20;
  const scrollObserver = useRef<IntersectionObserver | null>(null);

  // Reset page when context changes
  const currentContext = `${entityId}-${entityType}`;
  if (currentContext !== prevContext) {
    setPrevContext(currentContext);
    setPage(1);
  }

  const projectFilesQuery = useGetProjectFilesQuery(entityId, {
    skip: entityType !== "project"
  });
  const taskFilesQuery = useGetTaskFilesQuery(entityId, {
    skip: entityType !== "task"
  });

  const { data, isLoading, isFetching, error } = entityType === "project" ? projectFilesQuery : taskFilesQuery;

  const [renameFile, { isLoading: isRenaming }] = useRenameFileMutation();
  const [deleteFile, { isLoading: isDeleting }] = useDeleteFileMutation();
  const [triggerDownload] = useLazyDownloadFileQuery();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<FileItem | null>(null);
  
  const [previewOpen, setPreviewOpen] = useState(false);
  const [fileToPreview, setFileToPreview] = useState<FileItem | null>(null);

  // Process raw data into FileItem structure using useMemo
  const fullFileList = React.useMemo(() => {
    if (!data) return [];

    // Based on Swagger analysis, data is the array directly
    const files_raw = (data as RawFile[]) || [];
    return files_raw.map((file) => ({
      id: file.id,
      name: file.originalName || file.name || "Untitled File",
      url: file.url,
      size: file.sizeBytes || file.size || 0,
      type: file.mimeType || file.type || "",
      createdAt: file.createdAt,
      uploader: file.uploader,
    })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data]);

  // Frontend pagination logic using useMemo
  const displayedFiles = React.useMemo(() => {
    const end = page * PAGE_SIZE;
    return fullFileList.slice(0, end);
  }, [fullFileList, page]);

  const hasMore = displayedFiles.length < fullFileList.length;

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

  const handleDownload = async (file: FileItem) => {
    try {
      const response = await triggerDownload(file.id).unwrap();
      const blob = new Blob([response as any]);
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

  const handleView = (file: FileItem) => {
    setFileToPreview(file);
    setPreviewOpen(true);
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

  if (!displayedFiles || displayedFiles.length === 0) {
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
        {displayedFiles?.map((file: FileItem, index: number) => (
          <FileCard
            key={file?.id}
            file={file}
            isEditing={editingId === file.id}
            newName={newName}
            setNewName={setNewName}
            onRename={onRename}
            onDelete={(f) => {
              setFileToDelete(f);
              setDeleteModalOpen(true);
            }}
            onDownload={handleDownload}
            onView={handleView}
            setEditingId={setEditingId}
            isRenaming={isRenaming}
            lastFileElementRef={index === displayedFiles.length - 1 ? lastFileElementRef : undefined}
          />
        ))}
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

      <FilePreviewModal
        file={fileToPreview}
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onDownload={handleDownload}
      />
    </div>
  );
};

export default AllMediaComponent;