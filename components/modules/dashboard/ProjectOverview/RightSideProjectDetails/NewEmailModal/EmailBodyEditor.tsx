"use client";
import React from "react";
import ReuseableTipTapEditor from "./ReuseableTipTapEditor";

interface EmailBodyEditorProps {
  content: string;
  onContentChange: (content: string) => void;
  onAttachmentsChange: (attachments: File[]) => void;
  onSend: () => void;
}

const EmailBodyEditor: React.FC<EmailBodyEditorProps> = ({
  content,
  onContentChange,
  onAttachmentsChange,
  onSend
}) => {
  return (
    <ReuseableTipTapEditor
      content={content}
      onContentChange={onContentChange}
      onAttachmentsChange={onAttachmentsChange}
      onSend={onSend}
    />
  );
};

export default EmailBodyEditor;
