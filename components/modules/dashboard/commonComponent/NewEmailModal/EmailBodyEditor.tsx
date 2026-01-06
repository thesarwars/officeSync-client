"use client";
import React from "react";
import ReuseableTipTapEditor from "./ReuseableTipTapEditor";

interface EmailBodyEditorProps {
  content: string;
  onContentChange: (content: string) => void;
  onAttachmentsChange: (attachments: File[]) => void;
  onSend: () => void;
  isLoading?: boolean;
}

const EmailBodyEditor: React.FC<EmailBodyEditorProps> = ({
  content,
  onContentChange,
  onAttachmentsChange,
  onSend,
  isLoading
}) => {
  return (
    <ReuseableTipTapEditor
      content={content}
      onContentChange={onContentChange}
      onAttachmentsChange={onAttachmentsChange}
      onSend={onSend}
      isLoading={isLoading}
    />
  );
};

export default EmailBodyEditor;
