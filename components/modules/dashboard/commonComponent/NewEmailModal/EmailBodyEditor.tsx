"use client";

import ReuseableTipTapEditor from "./ReuseableTipTapEditor";

interface EmailBodyEditorProps {
  content: string;
  onContentChange: (content: string) => void;
  onAttachmentsChange: (attachments: File[]) => void;
  onSend: () => void;
  isLoading?: boolean;
}

const EmailBodyEditor = ({
  content,
  onContentChange,
  onAttachmentsChange,
  onSend,
  isLoading
}: EmailBodyEditorProps) => {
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
