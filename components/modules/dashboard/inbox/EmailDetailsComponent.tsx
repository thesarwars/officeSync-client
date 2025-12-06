/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { LuReply } from "react-icons/lu";
import { LuReplyAll } from "react-icons/lu";
import { IoReturnUpForward } from "react-icons/io5";
import { HiOutlineDotsHorizontal } from "react-icons/hi";
import { MdOutlineDeleteOutline } from "react-icons/md";
import { IoArrowBack } from "react-icons/io5";
import { useRouter } from "next/navigation";

import Image from "next/image";
import officesyncLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import arfazProfilePic from "@/public/assets/dashboard-svg/userIcon.jpg";
import ReplyCard from "./ReplyCard";
import ForwardEmailCard from "./ForwardEmailCard";

const EmailDetailsComponent = () => {
  const router = useRouter();
  const [replyToMessageId, setReplyToMessageId] = useState<number | null>(null);
  const [replyType, setReplyType] = useState<"reply" | "reply-all" | null>(
    null
  );
  const [forwardMessageId, setForwardMessageId] = useState<number | null>(null);
  const [showDropdown, setShowDropdown] = useState<number | null>(null);

  // Static demo data
  const emailThread = {
    subject: "Welcome to OfficeSync!",
    messages: [
      {
        id: 1,
        senderName: "OfficeSync",
        senderImage: officesyncLogo,
        senderEmail: "officesync@outlook.com",
        toEmail: "arfazahamed1@outlook.com",
        dateTime: "2024-01-01T10:00:00Z",
        body: "Hi Arfaz,\n\nThank you for signing up for OfficeSync! We're thrilled to have you on board.\n\nBest regards,\nOfficeSync Team",
        subject: "Welcome to OfficeSync!",
      },
      {
        id: 2,
        senderName: "Arfaz Ahamed",
        senderImage: arfazProfilePic,
        senderEmail: "arfazahamed1@outlook.com",
        toEmail: "support@officesync.com",
        dateTime: "2024-01-01T11:30:00Z",
        body: "Hello OfficeSync Team,\n\nThank you for the warm welcome! I'm looking forward to using your platform.\n\nBest regards,\nArfaz",
        subject: "Re: Welcome to OfficeSync!",
      },
    ],
  };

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

  const handleDelete = (messageId: number) => {
    console.log("Delete message:", messageId);
    setShowDropdown(null);
  };

  const handleSendReply = (content: string) => {
    console.log("Send reply:", content);
    setReplyToMessageId(null);
  };

  const handleDiscardReply = () => {
    setReplyToMessageId(null);
    setReplyType(null);
  };

  const getReplyRecipients = (message: any, type: "reply" | "reply-all") => {
    if (type === "reply") {
      return { to: message.senderEmail };
    }

    // Reply All: Include all original recipients except current user
    const allRecipients = emailThread.messages
      .filter((m) => m.id <= message.id)
      .flatMap((m) => [m.senderEmail, m.toEmail])
      .filter((email, index, arr) => arr.indexOf(email) === index) // Remove duplicates
      .filter((email) => email !== "user@example.com"); // Exclude current user

    return {
      to: message.senderEmail,
      cc: allRecipients
        .filter((email) => email !== message.senderEmail)
        .join(", "),
    };
  };

  const handleForwardClose = () => {
    setForwardMessageId(null);
  };

  // Show forward card if any message is being forwarded
  if (forwardMessageId) {
    const messageToForward = emailThread.messages.find(
      (m) => m.id === forwardMessageId
    );
    if (messageToForward) {
      return (
        <div className="h-full w-full flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <ForwardEmailCard
              onClose={handleForwardClose}
              originalMessage={messageToForward}
            />
          </div>
        </div>
      );
    }
  }

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      {/* Mobile Back Button + Subject Header */}
      <div className="shrink-0 p-3 sm:p-6 pb-2 sm:pb-4">
        {/* Back button - Mobile only */}
        <button
          onClick={() => router.push("/inbox")}
          className="lg:hidden flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <IoArrowBack className="w-5 h-5" />
          <span className="text-sm font-medium">Back to Inbox</span>
        </button>

        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
            {emailThread.subject}
          </h1>
        </div>
      </div>

      {/* Scrollable Messages with thin scrollbar */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 pb-3 sm:pb-6 scrollbar-thin">
        <div className="space-y-3 sm:space-y-4">
          {emailThread.messages.map((message) => (
            <div key={message.id}>
              {/* Reply Card appears ABOVE the message being replied to */}
              {replyToMessageId === message.id && replyType && (
                <div className="bg-white border border-gray-200 rounded-lg mb-3">
                  <ReplyCard
                    toEmail={getReplyRecipients(message, replyType).to}
                    ccEmail={getReplyRecipients(message, replyType).cc}
                    onSend={handleSendReply}
                    onDiscard={handleDiscardReply}
                  />
                </div>
              )}

              <div className="bg-white border border-gray-200 rounded-lg">
                {/* Message Header */}
                <div className="flex flex-col gap-3 p-3 sm:p-4 border-b border-gray-100">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <Image
                      src={message.senderImage}
                      alt={message.senderName}
                      width={32}
                      height={32}
                      className="rounded-full sm:w-10 sm:h-10"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <span className="font-medium text-sm sm:text-base text-gray-900 truncate">
                          {message.senderName}
                        </span>
                        <span className="text-xs sm:text-sm text-gray-500 truncate">
                          &lt;{message.senderEmail}&gt;
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600 mt-1">
                        <span className="font-medium">To:</span> {message.toEmail}
                      </div>
                    </div>
                    <div className="text-[10px] sm:text-xs text-gray-500">
                      {formatDateTime(message.dateTime)}
                    </div>
                  </div>

                  {/* Action buttons - Horizontal on desktop, can scroll on mobile if needed */}
                  <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-hide">
                    <button
                      onClick={() => {
                        setReplyToMessageId(message.id);
                        setReplyType("reply");
                      }}
                      className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md shrink-0"
                      title="Reply"
                    >
                      <LuReply className="w-4 h-4 text-gray-600" />
                    </button>

                    <button
                      onClick={() => {
                        setReplyToMessageId(message.id);
                        setReplyType("reply-all");
                      }}
                      className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md shrink-0"
                      title="Reply All"
                    >
                      <LuReplyAll className="w-4 h-4 text-gray-600" />
                    </button>

                    <button
                      onClick={() => setForwardMessageId(message.id)}
                      className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md shrink-0"
                      title="Forward"
                    >
                      <IoReturnUpForward className="w-4 h-4 text-gray-600" />
                    </button>

                    <div className="relative">
                      <button
                        onClick={() =>
                          setShowDropdown(
                            showDropdown === message.id ? null : message.id
                          )
                        }
                        className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md"
                      >
                        <HiOutlineDotsHorizontal className="w-4 h-4 text-gray-600" />
                      </button>

                      {showDropdown === message.id && (
                        <div className="absolute right-0 top-10 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-32">
                          <button
                            onClick={() => handleDelete(message.id)}
                            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          >
                            <MdOutlineDeleteOutline className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Message Body */}
                <div className="p-3 sm:p-4">
                  <div className="whitespace-pre-wrap text-sm sm:text-base text-gray-800">
                    {message.body}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmailDetailsComponent;
