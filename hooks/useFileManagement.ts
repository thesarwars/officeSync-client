/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useRef, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { 
  useRenameFileMutation, 
  useDeleteFileMutation, 
  useLazyDownloadFileQuery 
} from "@/lib/api/fileApi";
import { useGetProjectFilesQuery } from "@/lib/api/projectsApi";
import { useGetTaskFilesQuery } from "@/lib/api/tasksApi";
import { FileItem, RawFile } from "@/types/FileUpload/FileUploadType";

interface UseFileManagementProps {
  entityId: string;
  entityType: "project" | "task";
  pageSize?: number;
}

export const useFileManagement = ({ 
  entityId, 
  entityType, 
  pageSize = 20 
}: UseFileManagementProps) => {
  const [page, setPage] = useState(1);
  const [prevContext, setPrevContext] = useState(`${entityId}-${entityType}`);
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

  const fullFileList = useMemo(() => {
    if (!data) return [];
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

  const displayedFiles = useMemo(() => {
    const end = page * pageSize;
    return fullFileList.slice(0, end);
  }, [fullFileList, page, pageSize]);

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

  const handleDownload = useCallback(async (file: FileItem) => {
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
  }, [triggerDownload]);

  const handleRename = useCallback(async (id: string, nameToUse?: string) => {
    const finalName = nameToUse || newName;
    if (!finalName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    try {
      await renameFile({ id, originalName: finalName }).unwrap();
      toast.success("File renamed successfully");
      setEditingId(null);
    } catch (err) {
      toast.error("Failed to rename file");
      console.error(err);
    }
  }, [newName, renameFile]);

  const handleDeleteConfirm = useCallback(async () => {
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
  }, [deleteFile, fileToDelete]);

  const handleView = useCallback((file: FileItem) => {
    setFileToPreview(file);
    setPreviewOpen(true);
  }, []);

  return {
    displayedFiles,
    isLoading,
    isFetching,
    error,
    hasMore,
    lastFileElementRef,
    editingId,
    setEditingId,
    newName,
    setNewName,
    deleteModalOpen,
    setDeleteModalOpen,
    fileToDelete,
    setFileToDelete,
    previewOpen,
    setPreviewOpen,
    fileToPreview,
    setFileToPreview,
    isRenaming,
    isDeleting,
    handleDownload,
    handleRename,
    handleDeleteConfirm,
    handleView
  };
};
