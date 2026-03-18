/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import ReuseableTextEditorForEmail from "./ReuseableTextEditorforEmail/ReuseableTextEditorForEmail";
import { useForwardEmailMutation } from "@/lib/api/emailApi";
import { useUploadFileMutation } from "@/lib/api/fileApi";
import { useGetProfileSettingsQuery } from "@/lib/api/settingsApi";
// import { fileToBase64 } from "@/lib/utils/fileUtils";
import { toast } from "sonner";
import SafeHtml from "@/components/shared/SafeHtml";

interface ForwardEmailCardProps {
  onClose: () => void;
  fromEmail?: string;
  conversationId: string;
  originalMessage: {
    id: string; // Changed from number to string to match conversation data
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
  fromEmail,
  conversationId,
  originalMessage,
}: ForwardEmailCardProps) => {
  const [forwardEmail, { isLoading: isForwarding }] = useForwardEmailMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  const { data: profileSettings } = useGetProfileSettingsQuery({});
  const signature = profileSettings?.data?.signature;
  const signatureHtml = signature ? `<p><br></p><p><br></p>${signature}` : "";

  const handleSend = async (content: string, emailData: {
    to: string[];
    cc: string[];
    bcc: string[];
    subject?: string;
    reminder: string | null;
  }, attachments: any[]) => {
    try {
      let attachmentIds: string[] = [];

      if (attachments.length > 0) {
        toast.info(`Uploading ${attachments.length} attachment(s)...`);
        const uploadPromises = attachments.map(async (att) => {
          const fileFormData = new FormData();
          fileFormData.append("file", att.file);
          const response = await uploadFile(fileFormData).unwrap();
          return response?.data?.id || response?.id;
        });
        attachmentIds = await Promise.all(uploadPromises);
      }

      await forwardEmail({
        id: originalMessage.id,
        conversationId,
        data: {
          toRecipients: emailData.to.map(email => ({ email })),
          comment: content,
          attachmentIds: attachmentIds,
        },
      }).unwrap();

      toast.success("Email forwarded successfully");
      onClose();
    } catch (error: any) {
      console.error("Failed to forward email:", error);
      toast.error(error?.data?.message || "Failed to forward email");
    }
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
    <div className="w-full bg-gray-50 rounded-lg p-6">
      <ReuseableTextEditorForEmail
        onDiscard={onClose}
        onSend={handleSend}
        editorType="forward"
        from={fromEmail || "user@example.com"}
        isSending={isForwarding || isUploading}
        className="pt-3.5"
        initialContent={signatureHtml}
      />

      {/* Divider */}
      <div className="mt-6">
        <div className="border-t-2 border-gray-300"></div>
      </div>

      {/* Original Message Section */}
      <div className="mt-6">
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
                {originalMessage?.senderName}{" "}
                <span className="text-gray-500">
                  &lt;{originalMessage?.senderEmail}&gt;
                </span>
              </span>
            </div>

            <div className="flex items-start">
              <span className="text-sm font-semibold text-gray-600 min-w-[60px]">
                Date:
              </span>
              <span className="text-sm text-gray-800">
                {formatDateTime(originalMessage?.dateTime)}
              </span>
            </div>

            <div className="flex items-start">
              <span className="text-sm font-semibold text-gray-600 min-w-[60px]">
                To:
              </span>
              <span className="text-sm text-gray-800">
                {originalMessage?.toEmail}
              </span>
            </div>

            <div className="flex items-start">
              <span className="text-sm font-semibold text-gray-600 min-w-[60px]">
                Subject:
              </span>
              <span className="text-sm text-gray-800 font-medium">
                {originalMessage?.subject}
              </span>
            </div>
          </div>

          {/* Message Body */}
          <div className="px-4 pb-4">
            <div className="mt-3 pt-3 border-t border-gray-200">
              <SafeHtml 
                html={originalMessage?.body} 
                className="text-sm text-gray-800 leading-relaxed email-content"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForwardEmailCard;
