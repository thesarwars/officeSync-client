"use client";
import React, { useState } from "react";
import { toast } from "sonner";
import {
  useGetProjectNotesQuery,
  useDeleteProjectNoteMutation,
} from "@/lib/api/projectsApi";
import {
  useGetTaskNotesQuery,
  useDeleteTaskNoteMutation,
} from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import AddNoteModal from "../AddNoteModal/AddNoteModal";
import NoteSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Note";
import { useRole } from "@/hooks/useRole";
import NoteListCard from "./NoteListCard";
import { useRefreshSignalExternal } from "../../allTasks/TaskDataContext";

interface Note {
  id: string;
  body: string;
  authorId: string;
  author: {
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
  entityType: string;
  entityId: string;
}

interface AllNotesComponentProps {
  entityId: string;
  entityType: "project" | "task";
}

const AllNotesComponent = ({
  entityId,
  entityType,
}: AllNotesComponentProps) => {
   
  const { user, isAdminOrOwner, isMember } = useRole();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<{
    id: string;
    body: string;
  } | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  // Queries
  const {
    data: projectNotes,
    isLoading: isProjectNotesLoading,
    error: projectNotesError,
    refetch: refetchProjectNotes,
  } = useGetProjectNotesQuery(entityId, { skip: entityType !== "project" });
 
  const {
    data: taskNotes,
    isLoading: isTaskNotesLoading,
    error: taskNotesError,
    refetch: refetchTaskNotes,
  } = useGetTaskNotesQuery(entityId, { skip: entityType !== "task" });

  const refreshSignal = useRefreshSignalExternal();
  React.useEffect(() => {
    if (refreshSignal > 0) {
      if (entityType === "project") refetchProjectNotes();
      else refetchTaskNotes();
    }
  }, [refreshSignal, entityType, refetchProjectNotes, refetchTaskNotes]);

  // Mutations
  const [deleteProjectNote, { isLoading: isDeletingProjectNote }] =
    useDeleteProjectNoteMutation();
  const [deleteTaskNote, { isLoading: isDeletingTaskNote }] =
    useDeleteTaskNoteMutation();

  const notes = entityType === "project" ? projectNotes : taskNotes;
  const isLoading =
    entityType === "project" ? isProjectNotesLoading : isTaskNotesLoading;
  const error = entityType === "project" ? projectNotesError : taskNotesError;
  const isDeleting =
    entityType === "project" ? isDeletingProjectNote : isDeletingTaskNote;

  const handleDelete = async () => {
    if (!selectedNote) return;

    try {
      let res;
      if (entityType === "project") {
        res = await deleteProjectNote({
          id: entityId,
          noteId: selectedNote.id,
        }).unwrap();
      } else {
        res = await deleteTaskNote({
          id: entityId,
          noteId: selectedNote.id,
        }).unwrap();
      }

      if (res.success) {
        toast.success("Note deleted successfully");
        setIsDeleteModalOpen(false);
        setSelectedNote(null);
      } else {
        toast.error(res.message || "Failed to delete note");
      }
    } catch (err: unknown) {
      console.error("Failed to delete note", err);
      toast.error("An error occurred while deleting the note");
    }
  };

  const openDeleteModal = (note: { id: string; body: string }) => {
    setSelectedNote(note);
    setIsDeleteModalOpen(true);
    setActiveDropdown(null);
  };

  const openEditModal = (note: { id: string; body: string }) => {
    setSelectedNote(note);
    setIsEditModalOpen(true);
    setActiveDropdown(null);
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
        <p>Error loading notes. Please try again later.</p>
      </div>
    );
  }

  if (!notes || notes.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="flex justify-center mb-4">
          <NoteSVGComponent />
        </div>
        <p>No notes to display</p>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="divide-y divide-gray-100">
        {notes?.map((note: Note) => {
          const canManage = isAdminOrOwner || (isMember && user?.id === note?.author?.id);
          return (
            <NoteListCard
              key={note?.id}
              note={note}
              activeDropdown={activeDropdown}
              setActiveDropdown={setActiveDropdown}
              openEditModal={openEditModal}
              openDeleteModal={openDeleteModal}
              canManage={canManage}
            />
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Note"
        message="Are you sure you want to delete this note? This action cannot be undone."
        isLoading={isDeleting}
      />

      {/* Edit Note Modal */}
      <AddNoteModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        noteType={entityType}
        entityId={entityId}
        noteId={selectedNote?.id}
        initialContent={selectedNote?.body}
        isEditing={true}
      />
    </div>
  );
};

export default AllNotesComponent;
