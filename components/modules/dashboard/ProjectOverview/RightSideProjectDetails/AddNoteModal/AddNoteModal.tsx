"use client";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import NoteEditor from "./NoteEditor";

interface AddNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AddNoteModal: React.FC<AddNoteModalProps> = ({ isOpen, onClose }) => {
  const [noteContent, setNoteContent] = useState("");

  const handleSave = () => {
    console.log("Note Content:", noteContent);
    onClose();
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
          />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AddNoteModal;
