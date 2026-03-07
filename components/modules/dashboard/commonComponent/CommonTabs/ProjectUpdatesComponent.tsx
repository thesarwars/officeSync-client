/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { toast } from "sonner";
import {
  useCreateProjectUpdateMutation,
  useUpdateProjectUpdateMutation,
  useDeleteProjectUpdateMutation,
  useGetProjectUpdatesQuery,
} from "@/lib/api/projectsApi";
import { useGetProjectUpdateTypesQuery } from "@/lib/api/settingsApi";
import {
  useUploadFileMutation,
  useLazyDownloadFileQuery,
  useDeleteFileMutation,
} from "@/lib/api/fileApi";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";

// Child Components
import ProjectUpdateItem from "../../ProjectOverview/LeftSideActivityFeed/components/ProjectUpdateItem";
import ActivityUpdateInput from "../../ProjectOverview/LeftSideActivityFeed/components/ActivityUpdateInput";
import { ProjectUpdate, UpdateFile, UpdateType } from "@/types/Timeline/TimelineType";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useRefreshSignalExternal } from "../../allTasks/TaskDataContext";

interface ProjectUpdatesComponentProps {
  entityId: string;
  entityType?: string;
}

const ProjectUpdatesComponent = ({
  entityId,
}: ProjectUpdatesComponentProps) => {
  
  // Form State
  const [updateText, setUpdateText] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [currentFiles, setCurrentFiles] = useState<UpdateFile[]>([]);
  const [filesToDelete, setFilesToDelete] = useState<string[]>([]);
  const [selectedUpdateType, setSelectedUpdateType] = useState("");

  // UI State
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  // Delete Modals State
  const [deleteConfig, setDeleteConfig] = useState<{
    isOpen: boolean;
    type: "update" | null;
    id: string | null;
  }>({ isOpen: false, type: null, id: null });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const statusButtonRef = useRef<HTMLButtonElement>(null);

  // Queries
  const { data: updateTypesResponse, isLoading: isLoadingTypes } =
    useGetProjectUpdateTypesQuery(undefined);
  const {
    data: updatesData,
    isLoading: isLoadingUpdates,
    refetch: refetchUpdates,
  } = useGetProjectUpdatesQuery(entityId);

  const refreshSignal = useRefreshSignalExternal();
 useEffect(() => {
    if (refreshSignal > 0) {
      refetchUpdates();
    }
  }, [refreshSignal, refetchUpdates]);

  // Mutations
  const [createProjectUpdate, { isLoading: isCreating }] =
    useCreateProjectUpdateMutation();
  const [updateProjectUpdate, { isLoading: isUpdating }] =
    useUpdateProjectUpdateMutation();
  const [deleteProjectUpdate, { isLoading: isDeletingUpdate }] =
    useDeleteProjectUpdateMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();
  const [deleteFile] = useDeleteFileMutation();
  const [triggerDownload] = useLazyDownloadFileQuery();

  const updateTypes: UpdateType[] = useMemo(
    () => updateTypesResponse?.data || [],
    [updateTypesResponse]
  );
  
  // Sort updates by date (newest first)
  const updates: ProjectUpdate[] = useMemo(() => {
    if (!updatesData) return [];
    return [...updatesData].sort(
      (a: ProjectUpdate, b: ProjectUpdate) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [updatesData]);

  // Set default update type once loaded
  if (updateTypes.length > 0 && !selectedUpdateType) {
    const atRiskType =
      updateTypes.find((t) => t.icon === "at-risk") || updateTypes[0];
       if (atRiskType) setSelectedUpdateType(atRiskType.id);
  }

  const resetForm = useCallback(() => {
    setUpdateText("");
    setAttachedFiles([]);
    setCurrentFiles([]);
    setFilesToDelete([]);
    setIsEditing(false);
    setEditingUpdateId(null);
    setIsInputFocused(false);
    const atRiskType =
      updateTypes.find((t) => t.icon === "at-risk") || updateTypes[0];
    if (atRiskType) setSelectedUpdateType(atRiskType.id);
    setActiveDropdown(null);
  }, [updateTypes]);

  const handlePostUpdate = useCallback(async (text: string) => {
    if (!text.trim()) {
      toast.error("Please enter a project update.");
      return;
    }
    if (!selectedUpdateType) {
      toast.error("Please select a status.");
      return;
    }

    try {
      let projectUpdateId = editingUpdateId;

      if (isEditing && editingUpdateId) {
        await updateProjectUpdate({
          id: entityId,
          updateId: editingUpdateId,
          data: {
            updateTypeId: selectedUpdateType,
            body: text,
          },
        }).unwrap();

        // Handle file deletions in parallel
        if (filesToDelete.length > 0) {
          await Promise.allSettled(
            filesToDelete.map((fileId) =>
              deleteFile(fileId)
                .unwrap()
                .catch((err) =>
                  console.error(`Failed to delete file ${fileId}:`, err)
                )
            )
          );
        }
      } else {
        const response = await createProjectUpdate({
          id: entityId,
          data: {
            updateTypeId: selectedUpdateType,
            body: text,
          },
        }).unwrap();

        projectUpdateId = response.data?.id || response.id;
      }

      // Handle new file uploads in parallel
      if (attachedFiles.length > 0 && projectUpdateId) {
        const uploadPromises = attachedFiles.map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("source", "project_update");
          formData.append("projectId", entityId);
          formData.append("projectUpdateId", projectUpdateId!);

          try {
            await uploadFile(formData).unwrap();
          } catch (uploadErr: any) {
            console.error(`Failed to upload file ${file.name}:`, uploadErr);
            toast.error(`Failed to upload ${file.name}`);
          }
        });

        await Promise.allSettled(uploadPromises);
      }

      toast.success(
        isEditing
          ? "Project update updated successfully!"
          : "Project update posted successfully!"
      );

      resetForm();
      refetchUpdates();
      return true;
    } catch (error: any) {
      const errorMessage = error?.data?.message || "Failed to process update.";
      toast.error(errorMessage);
      console.error("Update Error:", error);
      return false;
    }
  }, [
    selectedUpdateType,
    editingUpdateId,
    isEditing,
    entityId,
    filesToDelete,
    attachedFiles,
    updateProjectUpdate,
    createProjectUpdate,
    deleteFile,
    uploadFile,
    refetchUpdates,
    resetForm,
  ]);

  const handleFileUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);
      setAttachedFiles((prev) => [...prev, ...files]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    []
  );

  const removeNewFile = useCallback((index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const removeCurrentFile = useCallback((fileId: string) => {
    setCurrentFiles((prev) => prev.filter((f) => f.id !== fileId));
    setFilesToDelete((prev) => [...prev, fileId]);
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteConfig.id || !deleteConfig.type) return;
    try {
      if (deleteConfig.type === "update") {
        await deleteProjectUpdate({
          id: entityId,
          updateId: deleteConfig.id,
        }).unwrap();
      }
      toast.success("Update deleted successfully");
      setDeleteConfig({ isOpen: false, type: null, id: null });
      refetchUpdates();
    } catch (err) {
      toast.error("Failed to delete update");
      console.error(err);
    }
  };

  const handleEditUpdate = useCallback((update: ProjectUpdate) => {
    setUpdateText(update.body);
    setSelectedUpdateType(update.updateType.id);
    setEditingUpdateId(update.id);
    setCurrentFiles(update.files || []);
    setFilesToDelete([]);
    setIsEditing(true);
    setIsInputFocused(true);
     // Scroll to top or input area if needed
     window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleDownload = useCallback(
    async (file: UpdateFile) => {
      try {
        const response = await triggerDownload(file.id).unwrap();
        const blob = new Blob([response as BlobPart]);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", file.originalName || "download");
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } catch (err) {
        toast.error("Failed to download file");
        console.error(err);
      }
    },
    [triggerDownload]
  );

  const handleOpenDelete = useCallback((id: string) => {
    setDeleteConfig({ isOpen: true, type: "update", id });
  }, []);

  const handleCloseDelete = () => {
    setDeleteConfig({ isOpen: false, type: null, id: null });
  };

  return (
    <div className="flex flex-col h-full w-full relative">
     

      <div className="flex-1 overflow-y-auto sm:p-6 p-3 pb-20 scrollbar-thin">
        {isLoadingUpdates ? (
          <div className="flex justify-center items-center h-40">
            <LoadingSpinner />
          </div>
        ) : updates?.length === 0 ? (
           <div className="text-center text-gray-500 py-10">
            No updates found. Be the first to post an update!
           </div>
        ) : (
          <div className="space-y-4">
            {updates.map((update) => (
              <ProjectUpdateItem
                key={update?.id}
                id={update?.id}
                update={update}
                onEdit={handleEditUpdate}
                onDelete={() => handleOpenDelete(update?.id)}
                onDownload={handleDownload}
                isDropdownOpen={activeDropdown === update?.id}
                setActiveDropdown={setActiveDropdown}
              />
            ))}
          </div>
        )}
      </div>

       <div className="shrink-0 bg-white z-10">
        <ActivityUpdateInput
            initialText={updateText}
            selectedUpdate={selectedUpdateType}
            setSelectedUpdate={setSelectedUpdateType}
            isEditing={isEditing}
            onCancelEdit={resetForm}
            onPostUpdate={handlePostUpdate}
            attachedFiles={attachedFiles}
            removeFile={removeNewFile}
            currentFiles={currentFiles}
            removeCurrentFile={removeCurrentFile}
            onFileUpload={handleFileUpload}
            isInputFocused={isInputFocused}
            setIsInputFocused={setIsInputFocused}
            updateTypes={updateTypes}
            isLoadingTypes={isLoadingTypes}
            isCreating={isCreating}
            isUpdating={isUpdating}
            isUploading={isUploading}
            fileInputRef={fileInputRef}
            statusButtonRef={statusButtonRef}
            showStatusDropdown={showStatusDropdown}
            setShowStatusDropdown={setShowStatusDropdown}
        />
       </div>

      <DeleteConfirmationModal
        isOpen={deleteConfig.isOpen}
        onClose={handleCloseDelete}
        onConfirm={handleDeleteConfirm}
        title="Delete Update"
        message="Are you sure you want to delete this update? This action cannot be undone."
        isLoading={isDeletingUpdate}
      />
    </div>
  );
};

export default ProjectUpdatesComponent;
