"use client";
import React from "react";
import { EditorContent } from "@tiptap/react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import ReuseableTipTapEditorToolbar from "../../../../shared/ReuseableTipTapEditorToolbar";

interface NoteEditorProps {
  content: string;
  onContentChange: (content: string) => void;
  onSave: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const NoteEditor: React.FC<NoteEditorProps> = ({
  content,
  onContentChange,
  onSave,
  onCancel,
  isLoading = false,
}) => {
  const editor = useTipTapEditor({
    initialContent: content,
    onUpdate: onContentChange,
    minHeight: "280px",
    maxHeight: "280px",
  });

  if (!editor) {
    return (
      <div className="w-full p-3.5 rounded-lg border border-gray-200 h-[400px]">
        <div className="animate-pulse bg-gray-200 h-full rounded"></div>
      </div>
    );
  }

  return (
    <div className="w-full  rounded-lg border border-gray-200 h-[400px] flex flex-col">
      {/* Toolbar */}
      <ReuseableTipTapEditorToolbar editor={editor} />

      {/* Editor Body */}
      <div className="h-[280px] overflow-y-auto">
        <EditorContent editor={editor} />
      </div>

      {/* Separator */}
      <hr className="border-gray-200 w-full" />

      {/* Bottom Section */}
      <div className="w-full p-3.5 flex items-center justify-between">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-gray-600 border border-gray-300 bg-gray-50 rounded-lg hover:bg-gray-200"
        >
          Cancel
        </button>

        <button
          onClick={onSave}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 flex items-center gap-2"
        >
          {isLoading && (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          )}
          {isLoading ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default NoteEditor;
