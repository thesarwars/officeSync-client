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
import { useRefreshSignalExternal } from "@/components/modules/dashboard/allTasks/TaskDataContext";



const AllActivitiesComponent = () => {
  // console.log("Rendered-AllActivitiesComponent")
  const params = useParams();
  const projectId = params?.id as string;

  // Form State
  const [initialText, setInitialText] = useState("");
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
  const [lastSyncKey, setLastSyncKey] = useState<string | null>(null);

  // Reset state when project changes
  const [lastProjectId, setLastProjectId] = useState(projectId);
  if (projectId !== lastProjectId) {
    setLastProjectId(projectId);
    setPage(1);
    setAllEvents([]);
    if (setLastSyncKey) setLastSyncKey(null);
  }

  const lastSignalRef = useRef(0);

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
  
  // Extract tasks array from response (could be array or object with data property)
  const tasks: Task[] = useMemo(() => {
    if (!tasksData) return [];
    const resp = tasksData as any;
    if (resp.pages) {
      return resp.pages.flatMap((page: any) => Array.isArray(page) ? page : (page.data || []));
    }
    return Array.isArray(tasksData) ? tasksData : (tasksData as any).data || [];
  }, [tasksData]);
  


  // Robust Sync Key (V18): Detects changes without blind resets
  const currentSyncKey = useMemo(() => {
    const data = timelineData as any;
    if (!data?.events) return null;
    const firstFive = data.events.slice(0, 5).map((e: any) => e.id).join(",");
    const total = data?.meta?.totalCount || data?.meta?.total || 0;
    return `${firstFive}|${total}`;
  }, [timelineData]);


  // Synchronize timeline events with state during render (Hybrid Upsert)
  if (timelineData && currentSyncKey !== lastSyncKey) {
    setLastSyncKey(currentSyncKey);
    const data = timelineData as any;
    const incomingEvents = data.events || [];
    const meta = data.meta;
    
    setAllEvents(prev => {
      if (page === 1) {
        // Hybrid Merge: Prepend new items without wiping loaded pages from scroll
        const existingIds = new Set(prev.map(e => e.id));
        const uniqueIncoming = incomingEvents.filter((e: any) => !existingIds.has(e.id));
        
        if (uniqueIncoming.length === 0 && prev.length > 0) return prev;
        
        // Items from page 1 always go to the top, then merge with existing
        const merged = [...uniqueIncoming, ...prev];
        // Sort to ensure correct timeline order (descending)
        return merged.sort((a, b) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
      }

      // Standard append for subsequent pages
      const existingIds = new Set(prev.map(e => e.id));
      const uniqueIncoming = incomingEvents.filter((e: any) => !existingIds.has(e.id));
      return [...prev, ...uniqueIncoming];
    });
    
    // Update hasMore based on meta info (Improved V18)
    const totalCount = meta?.totalCount || meta?.total || 0;
    if (totalCount > 0) {
      setHasMore(totalCount > allEvents.length);
    } else {
      setHasMore(incomingEvents.length >= 10);
    }
  }

  // Set default update type once loaded
  if (updateTypes.length > 0 && !selectedUpdateType) {
    const atRiskType = updateTypes.find((t) => t.icon === "at-risk") || updateTypes[0];
    setSelectedUpdateType(atRiskType.id);
  }

  const handleRefresh = useCallback(() => {
    // Soft Refresh: Refetch Page 1 and let Sync logic merge new items
    if (page !== 1) {
      setPage(1);
    } else {
      refetchTimeline();
    }
    setLastSyncKey(null); // Force sync check
  }, [page, refetchTimeline, setLastSyncKey]);

  const resetForm = useCallback(() => {
    setInitialText("");
    setAttachedFiles([]);
    setCurrentFiles([]);
    setFilesToDelete([]);
    setIsEditing(false);
    setEditingUpdateId(null);
    setIsInputFocused(false);
    const atRiskType = updateTypes?.find((t) => t?.icon === "at-risk") || updateTypes[0];
    if (atRiskType) setSelectedUpdateType(atRiskType?.id);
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
                id: projectId,
                updateId: editingUpdateId,
                data: {
                    updateTypeId: selectedUpdateType,
                    body: text,
                }
            }).unwrap();

            // Handle file deletions in parallel
            if (filesToDelete.length > 0) {
                await Promise.allSettled(
                    filesToDelete.map(fileId => 
                        deleteFile(fileId).unwrap().catch(err => 
                            console.error(`Failed to delete file ${fileId}:`, err)
                        )
                    )
                );
            }
        } else {
            const response = await createProjectUpdate({
                id: projectId,
                data: {
                    updateTypeId: selectedUpdateType,
                    body: text,
                }
            }).unwrap();
            
            projectUpdateId = response.data?.id || response.id;
        }

        // Handle new file uploads in parallel
        if (attachedFiles.length > 0 && projectUpdateId) {
            const uploadPromises = attachedFiles.map(async (file) => {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("source", "project_update");
                formData.append("projectId", projectId);
                formData.append("projectUpdateId", projectUpdateId!);
                
                try {
                    await uploadFile(formData).unwrap();
                } catch (uploadErr) {
                    console.error(`Failed to upload file ${file?.name}:`, uploadErr);
                    toast.error(`Failed to upload ${file?.name}`);
                }
            });

            await Promise.allSettled(uploadPromises);
        }

        toast.success(isEditing ? "Project update updated successfully!" : "Project update posted successfully!");
        
        resetForm();
        handleRefresh();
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
    projectId, 
    filesToDelete, 
    attachedFiles, 
    updateProjectUpdate, 
    createProjectUpdate, 
    deleteFile, 
    uploadFile, 
    resetForm, 
    handleRefresh
  ]);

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
        handleRefresh();
    } catch (err) {
        toast.error(`Failed to delete ${deleteConfig.type}`);
        console.error(err);
    }
  }, [deleteConfig, projectId, deleteProjectUpdate, deleteProjectNote, deleteTask, handleRefresh]);

  const handleEditUpdate = useCallback((update: ProjectUpdate) => {
    setInitialText(update.body);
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

  const handleOpenDeleteUpdate = useCallback((id: string) => {
    handleOpenDelete("update", id);
  }, [handleOpenDelete]);

  const handleOpenDeleteNote = useCallback((id: string) => {
    handleOpenDelete("note", id);
  }, [handleOpenDelete]);

  const handleOpenDeleteTask = useCallback((id: string) => {
    handleOpenDelete("task", id);
  }, [handleOpenDelete]);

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

  const handleLoadMore = useCallback(() => {
    setPage(prev => prev + 1);
  }, []);

  // Infinite scroll hook
  const { observerRef, isLoadingMore } = useInfiniteScroll({
    onLoadMore: handleLoadMore,
    hasMore,
    isLoading: isLoadingTimeline,
  });

  // Listen for global refresh signals from other components (modals, drawers)
  const refreshSignal = useRefreshSignalExternal();
  React.useEffect(() => {
    if (refreshSignal > lastSignalRef.current) {
      lastSignalRef.current = refreshSignal;
      handleRefresh();
    }
  }, [refreshSignal, handleRefresh]);

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex-1 overflow-y-auto sm:p-6 p-3">
        <div className="space-y-6">
          <NoNewTasksCard
            onNewTaskClick={handleNewTaskClick}
            tasks={tasks}
            isLoading={isLoadingTasks}
          />

          <ActivityFeedList
            events={allEvents}
            isLoading={isLoadingTimeline && page === 1}
            error={timelineError as any}
            onRetry={refetchTimeline}
            onEditUpdate={handleEditUpdate}
            onDeleteUpdate={handleOpenDeleteUpdate}
            onDownloadFile={handleDownload}
            onEditNote={handleEditNote}
            onDeleteNote={handleOpenDeleteNote}
            onDeleteTask={handleOpenDeleteTask}
            observerRef={observerRef as any}
            isLoadingMore={isLoadingMore}
            hasMore={hasMore}
          />
        </div>
      </div>

      <ActivityUpdateInput
        initialText={initialText}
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
        noteId={noteConfig?.id}
        initialContent={noteConfig?.body}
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
