/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { IoArrowBack } from "react-icons/io5";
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

  const handleClose = () => {
    onClose();
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      {/* Mobile Back Button */}
      <div className="lg:hidden p-3 border-b border-gray-200">
        <button
          onClick={handleClose}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <IoArrowBack className="w-5 h-5" />
          <span className="text-sm font-medium">Back</span>
        </button>
      </div>

      <div className="flex-1 w-full overflow-y-auto p-2 sm:p-4">
        <ReuseableTextEditorForEmail
          onDiscard={handleClose}
          onSend={handleSend}
          editorType="new"
          from="user@example.com"
          className="pt-3.5"
        />
      </div>
    </div>
  );
};

export default NewEmailCard;
