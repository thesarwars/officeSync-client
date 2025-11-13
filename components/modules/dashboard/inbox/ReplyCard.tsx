"use client";
import React from "react";
import ReuseableTextEditorForEmail from "./ReuseableTextEditorforEmail/ReuseableTextEditorForEmail";

interface ReplyCardProps {
  toEmail?: string;
  onSend?: (content: string) => void;
  onDiscard: () => void;
}

const ReplyCardComponent: React.FC<ReplyCardProps> = ({
  toEmail = "support@officesync.com",
  onSend,
  onDiscard,
}) => {
  const handleSend = (content: string) => {
    if (onSend) {
      onSend(content);
    }
  };

  return (
    <div className="mt-4">
      <ReuseableTextEditorForEmail
        onDiscard={onDiscard}
        onSend={handleSend}
        from="user@example.com"
        to={toEmail}
        editorType="reply"
      />
    </div>
  );
};

export default ReplyCardComponent;
