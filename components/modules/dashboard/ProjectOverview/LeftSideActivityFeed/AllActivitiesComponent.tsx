/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { 
  useCreateProjectUpdateMutation, 
  useGetProjectUpdatesQuery,
  useUpdateProjectUpdateMutation,
  useDeleteProjectUpdateMutation
} from "@/lib/api/projectsApi";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import { useGetProjectUpdateTypesQuery } from "@/lib/api/settingsApi";
import { useUploadFileMutation, useLazyDownloadFileQuery } from "@/lib/api/fileApi";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";

// Child Components
import NoNewTasksCard, { Task } from "./components/NoNewTasksCard";
import ActivityFeedList from "./components/ActivityFeedList";
import ActivityUpdateInput from "./components/ActivityUpdateInput";

export interface UpdateType {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Author {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  role: string;
}

export interface UpdateFile {
  id: string;
  originalName: string;
  url: string;
  sizeBytes: number;
  mimeType: string;
}

export interface ProjectUpdate {
  id: string;
  projectId: string;
  updateType: UpdateType;
  author: Author;
  body: string;
  files: UpdateFile[];
  createdAt: string;
  updatedAt: string;
}

const AllActivitiesComponent = () => {
  const params = useParams();
  const projectId = params?.id as string;

  const [updateText, setUpdateText] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [selectedUpdate, setSelectedUpdate] = useState(""); 
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [updateToDelete, setUpdateToDelete] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const statusButtonRef = useRef<HTMLButtonElement>(null);

  const { data: updateTypesResponse, isLoading: isLoadingTypes } = useGetProjectUpdateTypesQuery(undefined);
  const { data: updatesData, isLoading: isLoadingUpdates, error: updatesError, refetch: refetchUpdates } = useGetProjectUpdatesQuery(projectId);
  const { data: tasksData, isLoading: isLoadingTasks } = useGetAllTasksQuery({ projectId });
  
  const [createProjectUpdate, { isLoading: isCreating }] = useCreateProjectUpdateMutation();
  const [updateProjectUpdate, { isLoading: isUpdating }] = useUpdateProjectUpdateMutation();
  const [deleteProjectUpdate, { isLoading: isDeletingUpdate }] = useDeleteProjectUpdateMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();
  const [triggerDownload] = useLazyDownloadFileQuery();

  const updateTypes: UpdateType[] = React.useMemo(() => updateTypesResponse?.data || [], [updateTypesResponse]);
  const updates: ProjectUpdate[] = updatesData || [];

  // Set default update type once loaded
  React.useEffect(() => {
    if (updateTypes.length > 0 && !selectedUpdate) {
        const atRiskType = updateTypes.find((t) => t.icon === "at-risk") || updateTypes[0];
        setSelectedUpdate(atRiskType.id);
    }
  }, [updateTypes, selectedUpdate]);

  const handlePostUpdate = async () => {
    if (!updateText.trim()) {
        toast.error("Please enter a project update.");
        return;
    }
    if (!selectedUpdate) {
        toast.error("Please select a status.");
        return;
    }

    try {
        if (isEditing && editingUpdateId) {
            await updateProjectUpdate({
                id: projectId,
                updateId: editingUpdateId,
                data: {
                    updateTypeId: selectedUpdate,
                    body: updateText,
                }
            }).unwrap();
            toast.success("Project update updated successfully!");
            setIsEditing(false);
            setEditingUpdateId(null);
        } else {
            const response = await createProjectUpdate({
                id: projectId,
                data: {
                    updateTypeId: selectedUpdate,
                    body: updateText,
                }
            }).unwrap();
            
            const projectUpdateId = response.data?.id || response.id;

            if (attachedFiles.length > 0 && projectUpdateId) {
                for (const file of attachedFiles) {
                    const formData = new FormData();
                    formData.append("file", file);
                    formData.append("source", "project_update");
                    formData.append("projectId", projectId);
                    formData.append("projectUpdateId", projectUpdateId);
                    
                    try {
                        await uploadFile(formData).unwrap();
                    } catch (uploadErr) {
                        console.error(`Failed to upload file ${file.name}:`, uploadErr);
                        toast.error(`Failed to upload ${file.name}`);
                    }
                }
            }
            toast.success("Project update posted successfully!");
        }
        
        setUpdateText("");
        setAttachedFiles([]);
        setIsInputFocused(false);
    } catch (error: unknown) {
        const errorMessage = (error as { data?: { message?: string } })?.data?.message || "Failed to process update.";
        toast.error(errorMessage);
        console.error("Update Error:", error);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachedFiles((prev) => [...prev, ...files]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDeleteUpdate = async () => {
    if (!updateToDelete) return;
    try {
        await deleteProjectUpdate({ id: projectId, updateId: updateToDelete }).unwrap();
        toast.success("Update deleted successfully");
        setIsDeleteModalOpen(false);
        setUpdateToDelete(null);
    } catch (err) {
        toast.error("Failed to delete update");
        console.error(err);
    }
  };

  const handleEditUpdate = (update: ProjectUpdate) => {
    setUpdateText(update.body);
    setSelectedUpdate(update.updateType.id);
    setEditingUpdateId(update.id);
    setIsEditing(true);
    setIsInputFocused(true);
  };

  const handleDownload = async (file: UpdateFile) => {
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
  };

  return (
    <div className="flex flex-col h-full w-full">
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto sm:p-6 p-3">
        <div className="space-y-6">
          <NoNewTasksCard
            onNewTaskClick={() => setIsTaskModalOpen(true)}
            tasks={tasksData as Task[]}
            isLoading={isLoadingTasks}
          />

          <ActivityFeedList
            updates={updates}
            isLoading={isLoadingUpdates}
            error={updatesError as any}
            onRetry={refetchUpdates}
            onEditUpdate={handleEditUpdate}
            onDeleteUpdate={(id) => {
              setUpdateToDelete(id);
              setIsDeleteModalOpen(true);
            }}
            onDownloadFile={handleDownload}
          />
        </div>
      </div>

      <ActivityUpdateInput
        updateText={updateText}
        setUpdateText={setUpdateText}
        selectedUpdate={selectedUpdate}
        setSelectedUpdate={setSelectedUpdate}
        isEditing={isEditing}
        onCancelEdit={() => {
          setIsEditing(false);
          setEditingUpdateId(null);
          setUpdateText("");
        }}
        onPostUpdate={handlePostUpdate}
        attachedFiles={attachedFiles}
        removeFile={removeFile}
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

      <CreateNewTaskModalWithFewFields
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        projectId={projectId}
      />

      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteUpdate}
        title="Delete Update"
        message="Are you sure you want to delete this update? This action cannot be undone."
        isLoading={isDeletingUpdate}
      />
    </div>
  );
};

export default AllActivitiesComponent;
