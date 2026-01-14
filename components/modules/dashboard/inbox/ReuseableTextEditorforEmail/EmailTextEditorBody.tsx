"use client";
import  { useEffect } from "react";

import { EditorContent } from "@tiptap/react";

import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import { EditorToolbar } from "../TextEditorToolbar/EditorToolbar";

interface EmailTextEditorBodyProps {
  initialContent?: string;
  onUpdate?: (content: string) => void;
  minHeight?: string;
  maxHeight?: string;
  onFileSelect?: (files: File[]) => void;
}

const EmailTextEditorBody = ({
  initialContent = "",
  onUpdate,
  minHeight = "200px",
  maxHeight = "400px",
  onFileSelect,
}: EmailTextEditorBodyProps) => {
  const editor = useTipTapEditor({
    initialContent,
    onUpdate,
    minHeight,
    maxHeight,
  });

  useEffect(() => {
    if (editor && initialContent && editor.isEmpty) {
      editor.commands.setContent(initialContent);
    }
  }, [initialContent, editor]);

  if (!editor) {
    return (
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="animate-pulse bg-gray-200 h-48 rounded"></div>
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden max-w-full">
      <EditorToolbar editor={editor} onFileSelect={onFileSelect} />
      <div className="max-w-full overflow-hidden">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
};

export default EmailTextEditorBody;
