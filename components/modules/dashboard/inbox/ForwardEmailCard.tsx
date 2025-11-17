/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import ReuseableTextEditorForEmail from "./ReuseableTextEditorforEmail/ReuseableTextEditorForEmail";

interface ForwardEmailCardProps {
  onClose: () => void;
  originalMessage: {
    id: number;
    senderName: string;
    senderImage: any;
    senderEmail: string;
    toEmail: string;
    dateTime: string;
    body: string;
    subject: string;
  };
}

const ForwardEmailCard = ({
  onClose,
  originalMessage,
}: ForwardEmailCardProps) => {
  const handleSend = (content: string, emailData: {
    to: string[];
    cc: string[];
    bcc: string[];
    subject?: string;
    reminder: number | null;
  }, attachments: any[]) => {
    console.log("Forwarding email:", { content, emailData, attachments });
    onClose();
  };

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return (
      date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }) +
      " at " +
      date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    );
  };

  return (
    <div className="w-full bg-gray-50 rounded-lg">
      <div className="p-6">
        <ReuseableTextEditorForEmail
          onDiscard={onClose}
          onSend={handleSend}
          editorType="forward"
          from="user@example.com"
          className="pt-3.5"
        />
      </div>

      {/* Divider */}
      <div className="px-6">
        <div className="border-t-2 border-gray-300"></div>
      </div>

      {/* Original Message Section */}
      <div className="p-6">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          {/* Header */}
          <div className="px-4 py-3 bg-gray-100 border-b border-gray-200 rounded-t-lg">
            <h3 className="text-sm font-semibold text-gray-700">
              ---------- Forwarded message ----------
            </h3>
          </div>

          {/* Message Details */}
          <div className="p-4 space-y-2">
            <div className="flex items-start">
              <span className="text-sm font-semibold text-gray-600 min-w-[60px]">
                From:
              </span>
              <span className="text-sm text-gray-800">
                {originalMessage.senderName}{" "}
                <span className="text-gray-500">
                  &lt;{originalMessage.senderEmail}&gt;
                </span>
              </span>
            </div>

            <div className="flex items-start">
              <span className="text-sm font-semibold text-gray-600 min-w-[60px]">
                Date:
              </span>
              <span className="text-sm text-gray-800">
                {formatDateTime(originalMessage.dateTime)}
              </span>
            </div>

            <div className="flex items-start">
              <span className="text-sm font-semibold text-gray-600 min-w-[60px]">
                To:
              </span>
              <span className="text-sm text-gray-800">
                {originalMessage.toEmail}
              </span>
            </div>

            <div className="flex items-start">
              <span className="text-sm font-semibold text-gray-600 min-w-[60px]">
                Subject:
              </span>
              <span className="text-sm text-gray-800 font-medium">
                {originalMessage.subject}
              </span>
            </div>
          </div>

          {/* Message Body */}
          <div className="px-4 pb-4">
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                {originalMessage.body}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForwardEmailCard;
