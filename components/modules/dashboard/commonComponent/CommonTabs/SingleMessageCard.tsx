"use client";
import React from "react";
import Image from "next/image";
import { X } from "lucide-react";

import SafeHtml from "@/components/shared/SafeHtml";
import officesyncLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";

interface SingleMessageCardProps {
  message: {
    id: string;
    conversationId: string;
    subject: string;
    from: {
      email: string;
      name: string;
    };
    bodyPreview: string;
    body: {
      contentType: string;
      content: string;
    };
    isRead: boolean;
    hasAttachments: boolean;
    importance: string;
    receivedDateTime: string;
    sentDateTime: string;
  };
  onClose: () => void;
}

const SingleMessageCard: React.FC<SingleMessageCardProps> = ({
  message,
  onClose,
}) => {
  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 truncate flex-1">
            {message?.subject || "(No Subject)"}
          </h2>
          <button
            onClick={onClose}
            className="shrink-0 p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-700"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Message Content */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
          {/* Message Header */}
          <div className="flex flex-col gap-3 p-3 sm:p-4 border-b border-gray-100">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                {message?.from?.name ? (
                  <span className="text-sm font-bold">
                    {message?.from?.name[0].toUpperCase()}
                  </span>
                ) : (
                  <Image
                    src={officesyncLogo}
                    alt="OfficeSync"
                    width={24}
                    height={24}
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                  <span className="font-medium text-sm sm:text-base text-gray-900 truncate">
                    {message?.from?.name || message?.from?.email || "Unknown"}
                  </span>
                  <span className="text-xs sm:text-sm text-gray-500 truncate">
                    &lt;{message?.from?.email || "unknown@email.com"}&gt;
                  </span>
                </div>
                <div className="text-[10px] sm:text-xs text-gray-500 mt-1">
                  {formatDateTime(message?.receivedDateTime)}
                </div>
              </div>
            </div>
          </div>

          {/* Message Body */}
          <div className="p-3 sm:p-4">
            <SafeHtml
              html={message?.body?.content || message?.bodyPreview || ""}
              className="text-sm sm:text-base text-gray-800 email-content"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleMessageCard;
