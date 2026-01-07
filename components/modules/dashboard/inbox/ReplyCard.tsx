/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import ReuseableTextEditorForEmail from "./ReuseableTextEditorforEmail/ReuseableTextEditorForEmail";
import { useReplyToEmailMutation } from "@/lib/api/emailApi";
import { useGetProfileSettingsQuery } from "@/lib/api/settingsApi";
import { fileToBase64 } from "@/lib/utils/fileUtils";
import { toast } from "sonner";

interface ReplyCardProps {
  messageId: string;
  fromEmail?: string;
  toEmail?: string;
  ccEmail?: string;
  replyAll?: boolean;
  onDiscard: () => void;
  onSuccess?: () => void;
}

const ReplyCardComponent: React.FC<ReplyCardProps> = ({
  messageId,
  fromEmail,
  toEmail = "support@officesync.com",
  ccEmail,
  replyAll = false,
  onDiscard,
  onSuccess,
}) => {
  const [replyToEmail, { isLoading }] = useReplyToEmailMutation();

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
      const base64Attachments = await Promise.all(
        attachments.map((att) => fileToBase64(att.file))
      );

      await replyToEmail({
        id: messageId,
        data: {
          body: content,
          replyAll,
          toRecipients: emailData.to.map(email => ({ email })),
          ccRecipients: emailData.cc.map(email => ({ email })),
          bccRecipients: emailData.bcc.map(email => ({ email })),
          attachments: base64Attachments,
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
        isSending={isLoading}
        initialCc={ccEmail}
        initialContent={signatureHtml}
      />
    </div>
  );
};

export default ReplyCardComponent;
