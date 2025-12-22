/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { LuReply, LuReplyAll } from "react-icons/lu";
import { IoReturnUpForward, IoArrowBack } from "react-icons/io5";
import { HiOutlineDotsHorizontal } from "react-icons/hi";
import { MdOutlineDeleteOutline } from "react-icons/md";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import officesyncLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import ReplyCard from "./ReplyCard";
import ForwardEmailCard from "./ForwardEmailCard";
import { useGetEmailConversationQuery } from "@/lib/api/emailApi";
import type { ConversationMessage } from "@/types/Email/ConversationType";
import { processEmailContent } from "@/helpers/emailContentParser";
import { ChevronDown, ChevronUp } from "lucide-react";

interface EmailDetailsComponentProps {
  conversationId: string;
}

const EmailDetailsComponent = ({ conversationId }: EmailDetailsComponentProps) => {
  const router = useRouter();
  const [replyToMessageId, setReplyToMessageId] = useState<string | null>(null);
  const [replyType, setReplyType] = useState<"reply" | "reply-all" | null>(null);
  const [forwardMessageId, setForwardMessageId] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState<string | null>(null);
  const [expandedQuotes, setExpandedQuotes] = useState<Set<string>>(new Set());

  // Fetch conversation data from API
  const { data, isLoading, error } = useGetEmailConversationQuery(conversationId);

  // console.log("Conversation data:", data);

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

  const handleDelete = (messageId: string) => {
    console.log("Delete message:", messageId);
    setShowDropdown(null);
  };

  const handleSendReply = (content: string) => {
    console.log("Send reply:", content);
    setReplyToMessageId(null);
  };

  const toggleQuotedContent = (messageId: string) => {
    setExpandedQuotes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(messageId)) {
        newSet.delete(messageId);
      } else {
        newSet.add(messageId);
      }
      return newSet;
    });
  };

  const handleDiscardReply = () => {
    setReplyToMessageId(null);
    setReplyType(null);
  };

  const getReplyRecipients = (message: ConversationMessage, type: "reply" | "reply-all") => {
    if (type === "reply") {
      return { to: message.from.email };
    }

    // Reply All: Include all original recipients
    const allRecipients = [
      ...message.toRecipients.map((r: { email: string }) => r.email),
      ...message.ccRecipients.map((r: { email: string }) => r.email),
    ].filter((email, index, arr) => arr.indexOf(email) === index); // Remove duplicates

    return {
      to: message.from.email,
      cc: allRecipients.join(", "),
    };
  };

  const handleForwardClose = () => {
    setForwardMessageId(null);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
        <p className="text-sm text-gray-500">Loading conversation...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-8">
        <div className="text-center">
          <p className="text-sm font-medium text-red-500 mb-2">Failed to load conversation</p>
          <p className="text-xs text-gray-500 mb-4">Please try again or go back to inbox</p>
          <button
            onClick={() => router.push("/inbox")}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Inbox
          </button>
        </div>
      </div>
    );
  }

  // No data state
  if (!data || !data.messages || data.messages.length === 0) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-8">
        <p className="text-sm text-gray-500">No messages found in this conversation</p>
        <button
          onClick={() => router.push("/inbox")}
          className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
        >
          Back to Inbox
        </button>
      </div>
    );
  }

  const messages = data.messages;
  const subject = messages[0]?.subject || "(No Subject)";

  // Show forward card if any message is being forwarded
  if (forwardMessageId) {
    const messageToForward = messages.find((m: ConversationMessage) => m.id === forwardMessageId);
    if (messageToForward) {
      return (
        <div className="h-full w-full flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <ForwardEmailCard
              onClose={handleForwardClose}
              originalMessage={messageToForward as any}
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
            {subject}
          </h1>
        </div>
      </div>

      {/* Scrollable Messages with thin scrollbar */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 pb-3 sm:pb-6 scrollbar-thin">
        <div className="space-y-3 sm:space-y-4">
          {messages.map((message: ConversationMessage) => (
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
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      {message.from?.name ? (
                        <span className="text-sm font-bold">
                          {message.from.name[0].toUpperCase()}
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
                          {message.from?.name || message.from?.email || "Unknown"}
                        </span>
                        <span className="text-xs sm:text-sm text-gray-500 truncate">
                          &lt;{message.from?.email || "unknown@email.com"}&gt;
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600 mt-1">
                        <span className="font-medium">To:</span>{" "}
                        {message.toRecipients.map((r: { email: string }) => r.email).join(", ") || "Unknown"}
                      </div>
                      {message.ccRecipients && message.ccRecipients.length > 0 && (
                        <div className="text-xs sm:text-sm text-gray-600 mt-1">
                          <span className="font-medium">Cc:</span>{" "}
                          {message.ccRecipients.map((r: { email: string }) => r.email).join(", ")}
                        </div>
                      )}
                    </div>
                    <div className="text-[10px] sm:text-xs text-gray-500">
                      {formatDateTime(message.receivedDateTime)}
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
                  {(() => {
                    const emailContent = processEmailContent(
                      message.body?.content || message.bodyPreview || ""
                    );
                    const isExpanded = expandedQuotes.has(message.id);

                    return (
                      <>
                        {/* Main email content */}
                        <div 
                          className="text-sm sm:text-base text-gray-800"
                          dangerouslySetInnerHTML={{ 
                            __html: emailContent.mainContent
                          }}
                        />

                        {/* Quoted content toggle */}
                        {emailContent.quotedContent && (
                          <div className="mt-3">
                            <button
                              onClick={() => toggleQuotedContent(message.id)}
                              className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="w-4 h-4" />
                                  <span>Hide quoted text</span>
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-4 h-4" />
                                  <span>Show quoted text</span>
                                </>
                              )}
                            </button>

                            {/* Quoted content - shown when expanded */}
                            {isExpanded && (
                              <div 
                                className="mt-2 pl-3 border-l-2 border-gray-300 text-sm text-gray-600 bg-gray-50 p-2 rounded"
                                dangerouslySetInnerHTML={{ 
                                  __html: emailContent.quotedContent
                                }}
                              />
                            )}
                          </div>
                        )}
                      </>
                    );
                  })()}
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
