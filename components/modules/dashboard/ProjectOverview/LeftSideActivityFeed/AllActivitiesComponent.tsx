/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { 
  useCreateProjectUpdateMutation, 
  useUpdateProjectUpdateMutation,
  useDeleteProjectUpdateMutation,
  useGetProjectTimelineQuery,
  useDeleteProjectNoteMutation
} from "@/lib/api/projectsApi";
import { useGetAllTasksQuery, useDeleteTaskMutation } from "@/lib/api/tasksApi";
import { useGetProjectUpdateTypesQuery } from "@/lib/api/settingsApi";
import { useUploadFileMutation, useLazyDownloadFileQuery, useDeleteFileMutation } from "@/lib/api/fileApi";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import AddNoteModal from "../../commonComponent/AddNoteModal/AddNoteModal";

// Child Components
import NoNewTasksCard, { Task } from "./components/NoNewTasksCard";
import ActivityFeedList from "./components/ActivityFeedList";
import ActivityUpdateInput from "./components/ActivityUpdateInput";
import { ProjectUpdate, TimelineEvent, UpdateFile, UpdateType } from "@/types/Timeline/TimelineType";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";



const AllActivitiesComponent = () => {
  const params = useParams();
  const projectId = params?.id as string;

  // Form State
  const [updateText, setUpdateText] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [currentFiles, setCurrentFiles] = useState<UpdateFile[]>([]);
  const [filesToDelete, setFilesToDelete] = useState<string[]>([]);
  const [selectedUpdateType, setSelectedUpdateType] = useState(""); 
  
  // UI State
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);

  // Delete Modals State
  const [deleteConfig, setDeleteConfig] = useState<{
    isOpen: boolean;
    type: "update" | "note" | "task" | null;
    id: string | null;
  }>({ isOpen: false, type: null, id: null });

  // Note Modal State
  const [noteConfig, setNoteConfig] = useState<{
    isOpen: boolean;
    id?: string;
    body?: string;
  }>({ isOpen: false });

  // Infinite Scroll State
  const [page, setPage] = useState(1);
  const [allEvents, setAllEvents] = useState<TimelineEvent[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [prevTimelineData, setPrevTimelineData] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const statusButtonRef = useRef<HTMLButtonElement>(null);

  // Queries
  const { data: updateTypesResponse, isLoading: isLoadingTypes } = useGetProjectUpdateTypesQuery(undefined);
  const { data: timelineData, isLoading: isLoadingTimeline, error: timelineError, refetch: refetchTimeline } = useGetProjectTimelineQuery({ 
    id: projectId, 
    page, 
    limit: 10 
  });
  const { data: tasksData, isLoading: isLoadingTasks } = useGetAllTasksQuery({ projectId });
  
  // Mutations
  const [createProjectUpdate, { isLoading: isCreating }] = useCreateProjectUpdateMutation();
  const [updateProjectUpdate, { isLoading: isUpdating }] = useUpdateProjectUpdateMutation();
  const [deleteProjectUpdate, { isLoading: isDeletingUpdate }] = useDeleteProjectUpdateMutation();
  const [deleteProjectNote, { isLoading: isDeletingNote }] = useDeleteProjectNoteMutation();
  const [deleteTask, { isLoading: isDeletingTask }] = useDeleteTaskMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();
  const [deleteFile] = useDeleteFileMutation();
  const [triggerDownload] = useLazyDownloadFileQuery();

  const updateTypes: UpdateType[] = useMemo(() => updateTypesResponse?.data || [], [updateTypesResponse]);
  
  // Accumulate events from paginated responses

  // Synchronize timeline events with state during render to avoid cascading renders
  if (timelineData && timelineData !== prevTimelineData) {
    setPrevTimelineData(timelineData);
    const newEvents = (timelineData as any)?.events || [];
    const pagination = (timelineData as any)?.pagination;
    
    if (page === 1) {
      // First page: replace all events
      setAllEvents(newEvents);
    } else {
      // Subsequent pages: append new events
      setAllEvents(prev => [...prev, ...newEvents]);
    }
    
    // Update hasMore based on pagination info
    if (pagination) {
      setHasMore(pagination.currentPage < pagination.totalPages);
    } else {
      // Fallback: if no pagination info, check if we got fewer events than limit
      setHasMore(newEvents.length >= 10);
    }
  }

  // Set default update type once loaded
  if (updateTypes.length > 0 && !selectedUpdateType) {
    const atRiskType = updateTypes.find((t) => t.icon === "at-risk") || updateTypes[0];
    setSelectedUpdateType(atRiskType.id);
  }

  const resetForm = useCallback(() => {
    setUpdateText("");
    setAttachedFiles([]);
    setCurrentFiles([]);
    setFilesToDelete([]);
    setIsEditing(false);
    setEditingUpdateId(null);
    setIsInputFocused(false);
    const atRiskType = updateTypes.find((t) => t.icon === "at-risk") || updateTypes[0];
    if (atRiskType) setSelectedUpdateType(atRiskType.id);
    // Reset pagination when posting new update
    setPage(1);
    setAllEvents([]);
    setHasMore(true);
    setPrevTimelineData(null);
  }, [updateTypes]);

  const handlePostUpdate = useCallback(async () => {
    if (!updateText.trim()) {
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
                id: projectId,
                updateId: editingUpdateId,
                data: {
                    updateTypeId: selectedUpdateType,
                    body: updateText,
                }
            }).unwrap();

            // Handle file deletions
            if (filesToDelete.length > 0) {
                for (const fileId of filesToDelete) {
                    try {
                        await deleteFile(fileId).unwrap();
                    } catch (err) {
                        console.error(`Failed to delete file ${fileId}:`, err);
                    }
                }
            }
            toast.success("Project update updated successfully!");
        } else {
            const response = await createProjectUpdate({
                id: projectId,
                data: {
                    updateTypeId: selectedUpdateType,
                    body: updateText,
                }
            }).unwrap();
            
            projectUpdateId = response.data?.id || response.id;
        }

        // Handle new file uploads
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

        if (!isEditing) {
            toast.success("Project update posted successfully!");
        }
        
        resetForm();
        refetchTimeline();
    } catch (error: any) {
        const errorMessage = error?.data?.message || "Failed to process update.";
        toast.error(errorMessage);
        console.error("Update Error:", error);
    }
  }, [updateText, selectedUpdateType, editingUpdateId, isEditing, projectId, filesToDelete, attachedFiles, updateProjectUpdate, createProjectUpdate, deleteFile, uploadFile, refetchTimeline, resetForm]);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachedFiles((prev) => [...prev, ...files]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const removeNewFile = useCallback((index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const removeCurrentFile = useCallback((fileId: string) => {
    setCurrentFiles((prev) => prev.filter((f) => f.id !== fileId));
    setFilesToDelete((prev) => [...prev, fileId]);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteConfig.id || !deleteConfig.type) return;
    try {
        if (deleteConfig.type === "update") {
            await deleteProjectUpdate({ id: projectId, updateId: deleteConfig.id }).unwrap();
        } else if (deleteConfig.type === "note") {
            await deleteProjectNote({ id: projectId, noteId: deleteConfig.id }).unwrap();
        } else if (deleteConfig.type === "task") {
            await deleteTask(deleteConfig.id).unwrap();
        }
        toast.success(`${deleteConfig.type} deleted successfully`);
        setDeleteConfig({ isOpen: false, type: null, id: null });
        refetchTimeline();
    } catch (err) {
        toast.error(`Failed to delete ${deleteConfig.type}`);
        console.error(err);
    }
  }, [deleteConfig, projectId, deleteProjectUpdate, deleteProjectNote, deleteTask, refetchTimeline]);

  const handleEditUpdate = useCallback((update: ProjectUpdate) => {
    setUpdateText(update.body);
    setSelectedUpdateType(update.updateType.id);
    setEditingUpdateId(update.id);
    setCurrentFiles(update.files || []);
    setFilesToDelete([]);
    setIsEditing(true);
    setIsInputFocused(true);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }, []);

  const handleEditNote = useCallback((note: any) => {
    setNoteConfig({ isOpen: true, id: note.id, body: note.body });
  }, []);

  const handleDownload = useCallback(async (file: UpdateFile) => {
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
  }, [triggerDownload]);

  const handleOpenDelete = useCallback((type: "update" | "note" | "task", id: string) => {
    setDeleteConfig({ isOpen: true, type, id });
  }, []);

  const handleNewTaskClick = useCallback(() => {
    setIsTaskModalOpen(true);
  }, []);

  const handleCloseDelete = useCallback(() => {
    setDeleteConfig({ isOpen: false, type: null, id: null });
  }, []);

  const handleCloseNote = useCallback(() => {
    setNoteConfig({ isOpen: false });
  }, []);

  const handleCloseTask = useCallback(() => {
    setIsTaskModalOpen(false);
  }, []);

  // Infinite scroll hook
  const { observerRef, isLoadingMore } = useInfiniteScroll({
    onLoadMore: () => setPage(prev => prev + 1),
    hasMore,
    isLoading: isLoadingTimeline,
  });

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex-1 overflow-y-auto sm:p-6 p-3">
        <div className="space-y-6">
          <NoNewTasksCard
            onNewTaskClick={handleNewTaskClick}
            tasks={tasksData as Task[]}
            isLoading={isLoadingTasks}
          />

          <ActivityFeedList
            events={allEvents}
            isLoading={isLoadingTimeline && page === 1}
            error={timelineError as any}
            onRetry={refetchTimeline}
            onEditUpdate={handleEditUpdate}
            onDeleteUpdate={(id: string) => handleOpenDelete("update", id)}
            onDownloadFile={handleDownload}
            onEditNote={handleEditNote}
            onDeleteNote={(id: string) => handleOpenDelete("note", id)}
            onDeleteTask={(id: string) => handleOpenDelete("task", id)}
            observerRef={observerRef}
            isLoadingMore={isLoadingMore}
          />
        </div>
      </div>

      <ActivityUpdateInput
        updateText={updateText}
        setUpdateText={setUpdateText}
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

      <CreateNewTaskModalWithFewFields
        isOpen={isTaskModalOpen}
        onClose={handleCloseTask}
        projectId={projectId}
      />

      <AddNoteModal
        isOpen={noteConfig.isOpen}
        onClose={handleCloseNote}
        noteType="project"
        entityId={projectId}
        noteId={noteConfig.id}
        initialContent={noteConfig.body}
        isEditing={true}
      />

      <DeleteConfirmationModal
        isOpen={deleteConfig.isOpen}
        onClose={handleCloseDelete}
        onConfirm={handleDeleteConfirm}
        title={`Delete ${deleteConfig.type || ""}`}
        message={`Are you sure you want to delete this ${deleteConfig.type || ""}? This action cannot be undone.`}
        isLoading={isDeletingUpdate || isDeletingNote || isDeletingTask}
      />
    </div>
  );
};

export default AllActivitiesComponent;
