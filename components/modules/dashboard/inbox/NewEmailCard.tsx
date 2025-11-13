/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import ReuseableTextEditorForEmail from "./ReuseableTextEditorforEmail/ReuseableTextEditorForEmail";

interface NewEmailCardProps {
  onClose: () => void;
}

const NewEmailCard = ({ onClose }: NewEmailCardProps) => {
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
    console.log("Sending email:", { content, emailData, attachments });
    onClose();
  };

  return (
    <div className="p-4">
      <ReuseableTextEditorForEmail
        onDiscard={onClose}
        onSend={handleSend}
        editorType="new"
        from="user@example.com"
        className="pt-3.5"
      />
    </div>
  );
};

export default NewEmailCard;
