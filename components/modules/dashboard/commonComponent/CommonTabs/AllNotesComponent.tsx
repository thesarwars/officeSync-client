"use client";
import React, { useState } from "react";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FiEdit } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import Image from "next/image";
import { toast } from "sonner";
import moment from "moment";

import {
  useGetProjectNotesQuery,
  useDeleteProjectNoteMutation,
} from "@/lib/api/projectsApi";
import {
  useGetTaskNotesQuery,
  useDeleteTaskNoteMutation,
} from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import SafeHtml from "@/components/shared/SafeHtml";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import AddNoteModal from "../AddNoteModal/AddNoteModal";
import NoteSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Note";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { useRole } from "@/hooks/useRole";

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

const AllNotesComponent: React.FC<AllNotesComponentProps> = ({
  entityId,
  entityType,
}) => {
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
  } = useGetProjectNotesQuery(entityId, { skip: entityType !== "project" });

  const {
    data: taskNotes,
    isLoading: isTaskNotesLoading,
    error: taskNotesError,
  } = useGetTaskNotesQuery(entityId, { skip: entityType !== "task" });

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
            <div key={note?.id} className="p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden relative">
                {note?.author?.avatarUrl ? (
                  <Image
                    src={note?.author?.avatarUrl}
                    alt={note?.author?.displayName || "Author"}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <UserIconSVGComponent className="w-5 h-5 text-gray-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div className="flex flex-col">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {note?.author?.displayName || "Author"}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {note?.createdAt &&
                        moment(note?.createdAt).format("ddd, MMM D, hh:mm A")}
                    </span>
                  </div>

                  {canManage && (
                    <div className="relative">
                      <button
                        onClick={() =>
                          setActiveDropdown(
                            activeDropdown === note?.id ? null : note.id
                          )
                        }
                        className="p-1.5 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
                      >
                        <BsThreeDotsVertical className="w-4 h-4" />
                      </button>

                      {activeDropdown === note?.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveDropdown(null)}
                          />
                          <div className="absolute right-0 mt-1 z-20 w-36 bg-white rounded-lg shadow-lg border border-gray-200 py-1 overflow-hidden">
                            <button
                              onClick={() =>
                                openEditModal({ id: note?.id, body: note?.body })
                              }
                              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                              <FiEdit className="w-4 h-4" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() =>
                                openDeleteModal({ id: note?.id, body: note?.body })
                              }
                              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <AiOutlineDelete className="w-4 h-4" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div className="text-sm text-gray-700 leading-relaxed max-w-none">
                  <SafeHtml html={note?.body} />
                </div>
              </div>
            </div>
            </div>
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
