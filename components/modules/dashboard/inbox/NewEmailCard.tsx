"use client";
import React from "react";
import ReuseableTextEditorForEmail from "./ReuseableTextEditorforEmail/ReuseableTextEditorForEmail";

interface NewEmailCardProps {
  onClose: () => void;
}

const NewEmailCard = ({ onClose }: NewEmailCardProps) => {
  const handleSend = (content: string) => {
    console.log("Sending email:", content);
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
