/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import ReuseableTextEditorForEmail from "./ReuseableTextEditorforEmail/ReuseableTextEditorForEmail";
import { useReplyToEmailMutation } from "@/lib/api/emailApi";
import { useUploadFileMutation } from "@/lib/api/fileApi";
import { useGetProfileSettingsQuery } from "@/lib/api/settingsApi";
// import { fileToBase64 } from "@/lib/utils/fileUtils";
import { toast } from "sonner";

interface ReplyCardProps {
  messageId: string;
  conversationId: string;
  subject?: string;
  fromEmail?: string;
  toEmail?: string;
  ccEmail?: string;
  replyAll?: boolean;
  onDiscard: () => void;
  onSuccess?: () => void;
}

const ReplyCardComponent = ({
  messageId,
  conversationId,
  subject,
  fromEmail,
  toEmail = "support@officesync.com",
  ccEmail,
  replyAll = false,
  onDiscard,
  onSuccess,
}: ReplyCardProps) => {
  const [replyToEmail, { isLoading: isSendingReply }] = useReplyToEmailMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  const { data: profileSettings } = useGetProfileSettingsQuery({});
  const signature = profileSettings?.data?.signature;
  const signatureHtml = signature ? `<p><br></p><p><br></p>${signature}` : "";

  const handleSend = async (
    content: string,
    emailData: {
      to: string[];
      cc: string[];
      bcc: string[];
      subject?: string;
      reminder: string | null;
    },
    attachments: any[]
  ) => {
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

      // Format followUpReminder
      let followUpReminder = undefined;
      if (emailData.reminder) {
        followUpReminder = {
          dueDateString: emailData.reminder,
          title: `Follow up: REPLY - ${subject || "(No Subject)"}`,
          note: `Automatic follow-up for reply sent to ${emailData.to.join(", ")}`
        };
      }

      await replyToEmail({
        id: messageId,
        conversationId,
        data: {
          body: content,
          replyAll,
          toRecipients: emailData.to.map(email => ({ email })),
          ccRecipients: emailData.cc.map(email => ({ email })),
          bccRecipients: emailData.bcc.map(email => ({ email })),
          attachmentIds: attachmentIds,
          followUpReminder,
        },
      }).unwrap();

      toast.success("Reply sent successfully");
      if (onSuccess) onSuccess();
      onDiscard();
    } catch (error: any) {
      console.error("Failed to send reply:", error);
      toast.error(error?.data?.message || "Failed to send reply");
    }
  };

  return (
    <div className="mt-4">
      <ReuseableTextEditorForEmail
        onDiscard={onDiscard}
        onSend={handleSend}
        from={fromEmail || "user@example.com"}
        to={toEmail}
        editorType="reply"
        isSending={isSendingReply || isUploading}
        initialCc={ccEmail}
        initialContent={signatureHtml}
      />
    </div>
  );
};

export default ReplyCardComponent;
