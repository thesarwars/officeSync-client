"use client";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import NoteEditor from "./NoteEditor";
import { useCreateProjectNoteMutation } from "@/lib/api/projectsApi";
import { useCreateTaskNoteMutation } from "@/lib/api/tasksApi";
import { toast } from "sonner";

interface AddNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  noteType: "task" | "project" | string;
  entityId: string;
}

const AddNoteModal: React.FC<AddNoteModalProps> = ({ isOpen, onClose, noteType, entityId }) => {
  const [noteContent, setNoteContent] = useState("");
  const [createProjectNote, { isLoading: isProjectNoteLoading }] = useCreateProjectNoteMutation();
  const [createTaskNote, { isLoading: isTaskNoteLoading }] = useCreateTaskNoteMutation();

  const isLoading = noteType === "project" ? isProjectNoteLoading : isTaskNoteLoading;

  const handleSave = async () => {
    if (!noteContent.trim()) {
      toast.error("Note content cannot be empty");
      return;
    }

    try {
      let res;
      if (noteType === "project") {
        res = await createProjectNote({ id: entityId, data: { content: noteContent } }).unwrap();
      } else if (noteType === "task") {
        res = await createTaskNote({ id: entityId, data: { content: noteContent } }).unwrap();
      } else {
        toast.error("Invalid note type");
        return;
      }

      if (res.success) {
        toast.success("Note added successfully");
        setNoteContent(""); // Clear content for next time
        onClose();
      } else {
        toast.error(res.message || "Failed to add note");
      }
    } catch (error: unknown) {
      console.error("Failed to add note", error);
      const apiError = error as { data?: { message?: string }; message?: string };
      const errorMessage = apiError.data?.message || apiError.message || "Failed to add note";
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
          <h2 className="text-lg font-semibold text-gray-900">Add Note</h2>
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
