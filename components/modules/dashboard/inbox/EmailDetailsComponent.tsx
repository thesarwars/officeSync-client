 
"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import Image from "next/image";
import officesyncLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import ReplyCard from "./ReplyCard";
import ForwardEmailCard from "./ForwardEmailCard";
import { useGetEmailConversationQuery } from "@/lib/api/emailApi";
import { useCancelReminderMutation } from "@/lib/api/remindersApi";
import type { ConversationMessage } from "@/types/Email/ConversationType";
import { processEmailContent } from "@/helpers/emailContentParser";
import { ChevronDown, ChevronUp } from "lucide-react";
import { LuAlarmClockCheck } from "react-icons/lu";
import EmailMessageActions from "./EmailMessageActions";
import { toast } from "sonner";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";
import EmailDetailsHeader from "./EmailDetailsHeader";
import SafeHtml from "@/components/shared/SafeHtml";
import AttachmentRenderer from "@/components/shared/AttachmentRenderer";
import FilePreviewModal from "@/components/shared/FilePreviewModal";
import { useLazyDownloadFileQuery } from "@/lib/api/fileApi";
import { FileItem } from "@/types/FileUpload/FileUploadType";
import { EmailAttachment } from "@/types/Email/ConversationType";

interface EmailDetailsComponentProps {
  conversationId: string;
  hideActions?: boolean;
  onBack?: () => void;
  projectId?: string;
}

const EmailDetailsComponent = ({ conversationId, hideActions = false, onBack, projectId }: EmailDetailsComponentProps) => {
  const router = useRouter();
  const [replyToMessageId, setReplyToMessageId] = useState<string | null>(null);
  const [replyType, setReplyType] = useState<"reply" | "reply-all" | null>(null);
  const [forwardMessageId, setForwardMessageId] = useState<string | null>(null);
  const [expandedQuotes, setExpandedQuotes] = useState<Set<string>>(new Set());
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<{ id: string; subject: string } | null>(null);
  const user = useSelector((state: RootState) => state.user.user);
  const userEmail = user?.email || "";

  // Fetch conversation data from API
  const { data, isLoading, error } = useGetEmailConversationQuery(conversationId);
  const [cancelReminder, { isLoading: isCanceling }] = useCancelReminderMutation();
  const [triggerDownload] = useLazyDownloadFileQuery();

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);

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



  const handleDiscardReply = () => {
    setReplyToMessageId(null);
    setReplyType(null);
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

  const handleCreateTask = (messageId: string, subject: string) => {
    setSelectedMessage({ id: messageId, subject });
    setIsTaskModalOpen(true);
  };

  const handleCancelReminder = async (reminderId: string, conversationId: string) => {
    try {
      await cancelReminder({ id: reminderId, conversationId }).unwrap();
      toast.success("Reminder cancelled successfully");
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } };
      toast.error(err?.data?.message || "Failed to cancel reminder");
    }
  };

  const handlePreview = (attachment: EmailAttachment) => {
    setSelectedFile({
      id: attachment.id,
      name: attachment.name,
      type: attachment.contentType,
      size: attachment.size,
      url: "", // Not needed for preview since hook uses ID
      createdAt: new Date().toISOString(),
    });
    setIsPreviewOpen(true);
  };

  const handleDownload = async (file: FileItem | EmailAttachment) => {
    try {
      const result = await triggerDownload(file.id).unwrap();
      const url = window.URL.createObjectURL(result as Blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", file.name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download file");
    }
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
  if (!data || !data?.messages || data?.messages?.length === 0) {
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

  const messages = data?.messages;
  const subject = messages[0]?.subject || "(No Subject)";

  // Show forward card if any message is being forwarded
  if (forwardMessageId) {
    const messageToForward = messages?.find((m: ConversationMessage) => m?.id === forwardMessageId);
    if (messageToForward) {
      return (
        <div className="h-full w-full flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <ForwardEmailCard
              onClose={handleForwardClose}
              fromEmail={userEmail}
              conversationId={conversationId}
              originalMessage={{
                id: messageToForward?.id,
                senderName: messageToForward?.from?.name || "Unknown",
                senderImage: null,
                senderEmail: messageToForward?.from?.email || "unknown@email.com",
                toEmail: messageToForward?.toRecipients?.map((r: { email: string }) => r?.email).join(", "),
                dateTime: messageToForward?.receivedDateTime,
                body: messageToForward?.body?.content || messageToForward?.bodyPreview || "",
                subject: messageToForward?.subject,
              }}
            />
          </div>
        </div>
      );
    }
  }

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      <EmailDetailsHeader 
        subject={subject} 
        conversationId={conversationId} 
        hideActions={hideActions} 
        onBack={onBack} 
        hasReminder={!!data?.reminder || messages.some((m: ConversationMessage) => m.reminder)}
      />

      {/* Scrollable Messages with thin scrollbar */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 pb-3 sm:pb-6 scrollbar-thin">
        <div className="space-y-3 sm:space-y-4">
          {messages?.map((message: ConversationMessage) => (
            <div key={message?.id}>
              {/* Reply Card appears ABOVE the message being replied to */}
              {replyToMessageId === message?.id && replyType && (
                <div className="bg-white border border-gray-200 rounded-lg mb-3">
                  <ReplyCard
                    messageId={message?.id}
                    conversationId={conversationId}
                    subject={subject}
                    fromEmail={userEmail}
                    toEmail={getReplyRecipients(message, replyType).to}
                    ccEmail={getReplyRecipients(message, replyType).cc}
                    replyAll={replyType === "reply-all"}
                    onDiscard={handleDiscardReply}
                  />
                </div>
              )}

              <div className="bg-white border border-gray-200 rounded-lg">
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
                      <div className="text-xs sm:text-sm text-gray-600 mt-1">
                        <span className="font-medium">To:</span>{" "}
                        {message?.toRecipients?.map((r: { email: string }) => r?.email).join(", ") || "Unknown"}
                      </div>
                      {message?.ccRecipients && message?.ccRecipients?.length > 0 && (
                        <div className="text-xs sm:text-sm text-gray-600 mt-1">
                          <span className="font-medium">Cc:</span>{" "}
                          {message?.ccRecipients?.map((r: { email: string }) => r?.email).join(", ")}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-between">
                    <EmailMessageActions
                      messageId={message?.id}
                      conversationId={conversationId}
                      subject={subject}
                      onReply={() => {
                        setReplyToMessageId(message?.id);
                        setReplyType("reply");
                      }}
                      onReplyAll={() => {
                        setReplyToMessageId(message?.id);
                        setReplyType("reply-all");
                      }}
                      onForward={() => setForwardMessageId(message?.id)}
                      onCreateTask={() => handleCreateTask(message?.id, subject)}
                    />
                    <div className="text-[10px] sm:text-xs text-gray-500 whitespace-nowrap">
                      {formatDateTime(message?.receivedDateTime)}
                    </div>
                  </div>
                </div>

                {/* Reminder Display */}
             
                {(() => {
                   // Check for message-specific reminder or conversation-level reminder
                   const conversationReminder = data?.reminder;
                   
                   let messageReminder = message?.reminder;
                   
                   // If no message-specific reminder, try to match conversation reminder
                   if (!messageReminder && conversationReminder && conversationReminder.status === "scheduled") {
                     // Match if note equals subject, or title contains subject, or it's the first message and it's a general thread reminder
                     const subject = message?.subject || "";
                     const matchesSubject = conversationReminder.note === subject || 
                                          conversationReminder.title?.includes(subject);
                     
                     if (matchesSubject) {
                       messageReminder = conversationReminder;
                     }
                   }

                   if (!messageReminder || messageReminder.status !== "scheduled") return null;

                   return (
                    <div className="mx-3 sm:mx-4 mt-2 p-2 bg-gray-50 border border-gray-200 rounded-md flex items-center justify-between gap-3 group animate-in fade-in slide-in-from-top-1 duration-300">
                      <div className="flex items-center gap-2 min-w-0">
                        <LuAlarmClockCheck className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[11px] text-gray-700 truncate">
                            Follow-up reminder for {formatDateTime(messageReminder?.triggerAt)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleCancelReminder(messageReminder?.id, conversationId)}
                        disabled={isCanceling}
                        className="shrink-0 px-2 py-0.5 text-[10px] font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors disabled:opacity-50"
                      >
                        {isCanceling ? "..." : "Cancel"}
                      </button>
                    </div>
                   );
                })()}
                <div className="p-3 sm:p-4">
                  {(() => {
                    const emailContent = processEmailContent(
                      message?.body?.content || message?.bodyPreview || ""
                    );
                    const isExpanded = expandedQuotes.has(message?.id);

                    return (
                      <>
                        {/* Main email content */}
                        <SafeHtml 
                          html={emailContent?.mainContent} 
                          className="text-sm sm:text-base text-gray-800 email-content"
                        />

                        {/* Attachments Section */}
                        {message?.hasAttachments && message?.attachments && message?.attachments.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                Attachments ({message?.attachments.length})
                              </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                              {message?.attachments?.map((attachment) => (
                                <AttachmentRenderer
                                  key={attachment?.id}
                                  fileId={attachment?.id}
                                  onPreview={() => handlePreview(attachment)}
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Quoted content toggle */}
                        {emailContent?.quotedContent && (
                          <div className="mt-3">
                            <button
                              onClick={() => toggleQuotedContent(message?.id)}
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
                              <SafeHtml 
                                html={emailContent?.quotedContent || ""} 
                                className="mt-2 pl-3 border-l-2 border-gray-300 text-sm text-gray-600 bg-gray-50 p-2 rounded email-content"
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
      
      {/* Task Modal */}
      <CreateNewTaskModalWithFewFields
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        messageId={selectedMessage?.id}
        subjectSnapshot={selectedMessage?.subject}
        projectId={projectId}
      />

      {/* File Preview Modal */}
      <FilePreviewModal
        isOpen={isPreviewOpen}
        file={selectedFile}
        onClose={() => setIsPreviewOpen(false)}
        onDownload={handleDownload}
      />
    </div>
  );
};

export default EmailDetailsComponent;