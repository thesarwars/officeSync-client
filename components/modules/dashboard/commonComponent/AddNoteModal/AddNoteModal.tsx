"use client";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import NoteEditor from "./NoteEditor";
import { useCreateProjectNoteMutation, useUpdateProjectNoteMutation } from "@/lib/api/projectsApi";
import { useCreateTaskNoteMutation, useUpdateTaskNoteMutation } from "@/lib/api/tasksApi";
import { useTaskActions } from "../../allTasks/TaskDataContext";
import { useProjectActions } from "../../allProjects/ProjectDataContext";
import { toast } from "sonner";

interface AddNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  noteType: "task" | "project" | string;
  entityId: string;
  noteId?: string;
  initialContent?: string;
  isEditing?: boolean;
  onSuccess?: () => void;
}

const AddNoteModal = ({
  isOpen,
  onClose,
  noteType,
  entityId,
  noteId,
  initialContent = "",
  isEditing = false,
  onSuccess,
}: AddNoteModalProps) => {
  const [noteContent, setNoteContent] = useState(initialContent);
  const { triggerRefresh: triggerTaskRefresh } = useTaskActions();
  const { triggerRefresh: triggerProjectRefresh } = useProjectActions();


  const [prevInitialContent, setPrevInitialContent] = useState(initialContent);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (isOpen !== prevIsOpen || initialContent !== prevInitialContent) {
    setPrevIsOpen(isOpen);
    setPrevInitialContent(initialContent);
    if (isOpen) {
      setNoteContent(initialContent);
    }
  }

  const [createProjectNote, { isLoading: isProjectCreateLoading }] = useCreateProjectNoteMutation();
  const [updateProjectNote, { isLoading: isProjectUpdateLoading }] = useUpdateProjectNoteMutation();
  const [createTaskNote, { isLoading: isTaskCreateLoading }] = useCreateTaskNoteMutation();
  const [updateTaskNote, { isLoading: isTaskUpdateLoading }] = useUpdateTaskNoteMutation();

  const isLoading = React.useMemo(() => {
    return noteType === "project"
      ? isEditing
        ? isProjectUpdateLoading
        : isProjectCreateLoading
      : isEditing
      ? isTaskUpdateLoading
      : isTaskCreateLoading;
  }, [
    noteType,
    isEditing,
    isProjectUpdateLoading,
    isProjectCreateLoading,
    isTaskUpdateLoading,
    isTaskCreateLoading,
  ]);

  const handleSave = async () => {
    if (!noteContent.trim() || noteContent === "<p></p>") {
      toast.error("Note content cannot be empty");
      return;
    }

    try {
      let res;
      if (noteType === "project") {
        if (isEditing && noteId) {
          res = await updateProjectNote({
            id: entityId,
            noteId,
            data: { body: noteContent },
          }).unwrap();
        } else {
          res = await createProjectNote({
            id: entityId,
            data: { body: noteContent },
          }).unwrap();
        }
      } else if (noteType === "task") {
        if (isEditing && noteId) {
          res = await updateTaskNote({
            id: entityId,
            noteId,
            data: { body: noteContent },
          }).unwrap();
        } else {
          res = await createTaskNote({
            id: entityId,
            data: { body: noteContent },
          }).unwrap();
        }
      } else {
        toast.error("Invalid note type");
        return;
      }

      if (res.success) {
        toast.success(isEditing ? "Note updated successfully" : "Note added successfully");
        setNoteContent(""); // Clear content for next time
        
        // Trigger refreshes
        if (noteType === "project") {
          triggerProjectRefresh();
        } else {
          triggerTaskRefresh();
        }
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(res.message || "Failed to save note");
      }
    } catch (error: unknown) {
      console.error("Failed to save note", error);
      const apiError = error as { data?: { message?: string }; message?: string };
      const errorMessage =
        apiError.data?.message || apiError.message || "Failed to save note";
      toast.error(errorMessage);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Glassmorphism Background */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-4xl mx-4 p-4 sm:p-6 rounded-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEditing ? "Edit Note" : "Add Note"}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Note Editor */}
        <div className="py-6">
          <NoteEditor
            key={isOpen ? "open" : "closed"} // Force re-render when opening
            content={noteContent}
            onContentChange={setNoteContent}
            onSave={handleSave}
            onCancel={onClose}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AddNoteModal;
