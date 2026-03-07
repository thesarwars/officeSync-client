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
import { useProjectRefreshSignal, useProjectActions } from "@/components/modules/dashboard/allProjects/ProjectDataContext";



const AllActivitiesComponent = () => {
  const params = useParams();
  const projectId = params?.id as string;
  const refreshSignal = useProjectRefreshSignal();
  const { triggerRefresh } = useProjectActions();

  const handleGlobalRefresh = useCallback(() => {
    triggerRefresh();
  }, [triggerRefresh]);

  return (
    <AllActivitiesContent 
      key={`${projectId}-${refreshSignal}`}
      projectId={projectId}
      onGlobalRefresh={handleGlobalRefresh}
    />
  );
};

interface ContentProps {
  projectId: string;
  onGlobalRefresh: () => void;
}

const AllActivitiesContent = ({ projectId, onGlobalRefresh }: ContentProps) => {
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
  const [prevTimelineData, setPrevTimelineData] = useState<any>(null);
  const [isResetting, setIsResetting] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const statusButtonRef = useRef<HTMLButtonElement>(null);

  // Queries
  const { data: updateTypesResponse, isLoading: isLoadingTypes } = useGetProjectUpdateTypesQuery(undefined);
  const { data: timelineData, isLoading: isLoadingTimeline, error: timelineError, refetch: refetchTimeline } = useGetProjectTimelineQuery({ 
    id: projectId, 
    page, 
    limit: 20 
  }, {
    refetchOnMountOrArgChange: true,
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
  


  // Synchronize timeline events with state during render to avoid cascading renders
  if (timelineData && timelineData !== prevTimelineData) {
    setPrevTimelineData(timelineData);
    const newEvents = (timelineData as any)?.events || [];
    const meta = (timelineData as any)?.meta;
    
    if (page === 1) {
      // First page: replace all events
      setAllEvents(newEvents);
      setIsResetting(false);
    } else {
      // Subsequent pages: append new events with deduplication
      setAllEvents(prev => {
        const existingIds = new Set(prev.map(e => e.id));
        const uniqueNewEvents = newEvents.filter((e: TimelineEvent) => !existingIds.has(e.id));
        return [...prev, ...uniqueNewEvents];
      });
    }
    
    // Update hasMore based on meta info
    if (meta) {
      setHasMore(meta.hasNextPage || meta.page < meta.totalPages);
    } else {
      // Fallback: if no meta info, check if we got fewer events than limit
      setHasMore(newEvents.length >= 10);
    }
  }

  // Set default update type once loaded
  if (updateTypes.length > 0 && !selectedUpdateType) {
    const atRiskType = updateTypes.find((t) => t.icon === "at-risk") || updateTypes[0];
    setSelectedUpdateType(atRiskType.id);
  }

  const handleGlobalRefresh = useCallback(() => {
    // With the key pattern, we just need to notify the parent to update the refreshSignal
    onGlobalRefresh();
  }, [onGlobalRefresh]);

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
        handleGlobalRefresh();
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
    handleGlobalRefresh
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
        handleGlobalRefresh();
    } catch (err) {
        toast.error(`Failed to delete ${deleteConfig.type}`);
        console.error(err);
    }
  }, [deleteConfig, projectId, deleteProjectUpdate, deleteProjectNote, deleteTask, handleGlobalRefresh]);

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
    if (!isResetting) {
      setPage(prev => prev + 1);
    }
  }, [isResetting]);

  // Infinite scroll hook
  const { observerRef, isLoadingMore } = useInfiniteScroll({
    onLoadMore: handleLoadMore,
    hasMore,
    isLoading: isLoadingTimeline,
  });

  // Removed refreshSignal useEffect as it's now handled by the key prop pattern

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
            isLoading={(isLoadingTimeline && page === 1) || isResetting}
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