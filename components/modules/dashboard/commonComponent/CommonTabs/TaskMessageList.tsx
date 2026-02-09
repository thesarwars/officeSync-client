"use client";
import React, { useState } from "react";
import Image from "next/image";
import moment from "moment";
import { toast } from "sonner";

import { useUnlinkEmailFromTaskMutation } from "@/lib/api/tasksApi";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { useRole } from "@/hooks/useRole";

interface TaskMessageListProps {
  messages: Array<{
    id: string;
    taskId: string;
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
    linkedBy: {
      id: string;
      displayName: string;
      email: string;
      avatarUrl: string | null;
      role: string;
    };
    linkedAt: string;
  }>;
  taskId: string;
  onMessageClick: (messageId: string) => void;
}

// Helper function to clean message preview
const cleanMessagePreview = (bodyPreview: string): string => {
  // Remove common email reply patterns
  let cleaned = bodyPreview;

  // Remove "On [date] at [time] [name] <email> wrote:" pattern and everything after
  cleaned = cleaned.replace(/On .+? at .+? .+? <.+?> wrote:.*/gi, "");

  // Remove "From: ... Sent: ... To: ..." email headers
  cleaned = cleaned.replace(/From:.+/gi, "");
  cleaned = cleaned.replace(/Sent:.+/gi, "");
  cleaned = cleaned.replace(/To:.+/gi, "");
  cleaned = cleaned.replace(/Subject:.+/gi, "");

  // Remove quoted text markers like ">" at the start of lines
  cleaned = cleaned.replace(/^>+.*/gm, "");

  // Remove excessive whitespace and newlines
  cleaned = cleaned.replace(/\s+/g, " ").trim();

  // If the cleaned text is too short or empty, return the original (truncated)
  if (cleaned.length < 10) {
    return bodyPreview.substring(0, 150);
  }

  return cleaned;
};

const TaskMessageList: React.FC<TaskMessageListProps> = ({
  messages,
  taskId,
  onMessageClick,
}) => {
  const { user, isAdminOrOwner, isMember } = useRole();
  const [unlinkMessage, { isLoading: isUnlinking }] =
    useUnlinkEmailFromTaskMutation();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<{
    messageId: string;
    subject: string;
  } | null>(null);

  const handleUnlinkClick = (messageId: string, subject: string) => {
    setSelectedMessage({ messageId, subject });
    setIsDeleteModalOpen(true);
  };

  const handleUnlink = async () => {
    if (!selectedMessage) return;

    try {
      await unlinkMessage({
        id: taskId,
        messageId: selectedMessage.messageId,
      }).unwrap();

      // 204 No Content means success
      toast.success("Message unlinked successfully");
      setIsDeleteModalOpen(false);
      setSelectedMessage(null);
    } catch (err: unknown) {
      console.error("Failed to unlink message", err);
      toast.error("An error occurred while unlinking the message");
    }
  };

  return (
    <>
      <div className="divide-y divide-gray-200">
        {messages?.map((item) => (
          <div
            key={item?.id}
            className="py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start gap-3 px-4">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                {item?.linkedBy?.avatarUrl ? (
                  <Image
                    src={item?.linkedBy?.avatarUrl}
                    alt={item?.linkedBy?.displayName}
                    width={40}
                    height={40}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserIconSVGComponent className="w-5 h-5 text-gray-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                     <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {item?.linkedBy?.displayName ||
                          item?.linkedBy?.email ||
                          "Unknown Sender"}
                      </h3>
                      {!item?.message?.isRead && (
                        <span className="w-2 h-2 bg-blue-600 rounded-full shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-gray-500">
                      {item?.linkedAt &&
                        moment(item?.linkedAt).format(
                          "ddd, MMM D, hh:mm A"
                        )}
                    </span>
                  </div>

                  { (isAdminOrOwner || (isMember && user?.id === item?.linkedBy?.id)) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnlinkClick(item?.message?.id, item?.message?.subject);
                      }}
                      className="shrink-0 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200 hover:border-red-300"
                      title="Unlink message"
                    >
                      Unlink
                    </button>
                  )}
                </div>

                <div
                  onClick={() => onMessageClick(item?.message?.id)}
                  className="cursor-pointer"
                >
                  <h4 className="text-sm font-medium text-gray-900 mb-1 truncate">
                    {item?.message?.subject || "(No Subject)"}
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                    {cleanMessagePreview(item?.message?.bodyPreview)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleUnlink}
        title="Unlink Message"
        message={`Are you sure you want to unlink "${selectedMessage?.subject || "this message"}" from this task?`}
        isLoading={isUnlinking}
      />
    </>
  );
};

export default TaskMessageList;
