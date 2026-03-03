"use client";
import React, { useCallback } from "react";
import { Loader2 } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import MessageSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Message";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import FilePreviewModal from "@/components/shared/FilePreviewModal";
import FileCard from "@/components/modules/dashboard/commonComponent/CommonTabs/AllMediaComponent/FileCard";
import { useFileManagement } from "@/hooks/useFileManagement";
import { FileItem } from "@/types/FileUpload/FileUploadType";

interface SharedFileListProps {
  entityId: string;
  entityType: "project" | "task";
  hideView?: boolean;
  pageSize?: number;
}

const SharedFileList = ({
  entityId,
  entityType,
  hideView = false,
  pageSize = 20,
}: SharedFileListProps) => {
  const {
    displayedFiles,
    isLoading,
    isFetching,
    error,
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
    isRenaming,
    isDeleting,
    handleDownload,
    handleRename,
    handleDeleteConfirm,
    handleView,
  } = useFileManagement({ entityId, entityType, pageSize });

  const handleDeleteClick = useCallback((file: FileItem) => {
    setFileToDelete(file);
    setDeleteModalOpen(true);
  }, [setFileToDelete, setDeleteModalOpen]);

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
        <p>Error loading files. Please try again later.</p>
      </div>
    );
  }

  if (!displayedFiles || displayedFiles?.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="flex justify-center mb-4">
          <MessageSVGComponent />
        </div>
        <p>No files found</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto scrollbar-thin">
      <div className="space-y-3 min-w-max pb-2">
        {displayedFiles?.map((file: FileItem, index: number) => (
          <FileCard
            key={file?.id}
            file={file}
            isEditing={editingId === file?.id}
            newName={newName}
            setNewName={setNewName}
            onRename={handleRename}
            onDelete={handleDeleteClick}
            onDownload={handleDownload}
            onView={handleView}
            setEditingId={setEditingId}
            isRenaming={isRenaming}
            hideView={hideView}
            lastFileElementRef={index === displayedFiles?.length - 1 ? lastFileElementRef : undefined}
          />
        ))}
      </div>

      {isFetching && (
        <div className="flex justify-center py-4">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      )}

      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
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

export default SharedFileList;
