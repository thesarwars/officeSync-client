/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import ReuseableTextEditorForEmail from "./ReuseableTextEditorforEmail/ReuseableTextEditorForEmail";

interface ReplyCardProps {
  toEmail?: string;
  ccEmail?: string;
  onSend?: (
    content: string,
    emailData: {
      to: string[];
      cc: string[];
      bcc: string[];
      subject?: string;
      reminder: number | null;
    },
    attachments: any[]
  ) => void;
  onDiscard: () => void;
}

const ReplyCardComponent: React.FC<ReplyCardProps> = ({
  toEmail = "support@officesync.com",
  ccEmail,
  onSend,
  onDiscard,
}) => {
  const handleSend = (
    content: string,
    emailData: {
      to: string[];
      cc: string[];
      bcc: string[];
      subject?: string;
      reminder: number | null;
    },
    attachments: any[]
  ) => {
    if (onSend) {
      onSend(content, emailData, attachments);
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
        initialCc={ccEmail}
      />
    </div>
  );
};

export default ReplyCardComponent;
