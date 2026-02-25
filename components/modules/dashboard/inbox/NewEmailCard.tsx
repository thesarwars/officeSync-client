/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { IoArrowBack } from "react-icons/io5";
import ReuseableTextEditorForEmail from "./ReuseableTextEditorforEmail/ReuseableTextEditorForEmail";
import { useSendEmailMutation } from "@/lib/api/emailApi";
import { useUploadFileMutation } from "@/lib/api/fileApi";
import { useGetProfileSettingsQuery } from "@/lib/api/settingsApi";
// import { fileToBase64 } from "@/lib/utils/fileUtils";
import { toast } from "sonner";
import { useAppSelector } from "@/lib/hook";

interface NewEmailCardProps {
  onClose: () => void;
  fromEmail?: string;
}

const NewEmailCard = ({ onClose, fromEmail }: NewEmailCardProps) => {
  const { user } = useAppSelector((state) => state.user);
  const [sendEmail, { isLoading: isSendingEmail }] = useSendEmailMutation();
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

  // console.log("data", emailData)

      // Format followUpReminder
      let followUpReminder = undefined;
      if (emailData.reminder) {
        followUpReminder = {
          dueDateString: emailData.reminder,
          title: `Follow up: ${emailData.subject || "(No Subject)"}`,
          note: `Automatic follow-up for email sent to ${emailData.to.join(", ")}`
        };
      }

      await sendEmail({
        toRecipients: emailData.to.map(email => ({ email })),
        ccRecipients: emailData.cc.map(email => ({ email })),
        bccRecipients: emailData.bcc.map(email => ({ email })),
        subject: emailData.subject || "(No Subject)",
        body: content,
        attachmentIds: attachmentIds,
        followUpReminder,
      }).unwrap();

      toast.success("Email sent successfully");
      onClose();
    } catch (error: any) {
      console.error("Failed to send email:", error);
      toast.error(error?.data?.message || "Failed to send email");
    }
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
          from={fromEmail || user?.email || "user@example.com"}
          isSending={isSendingEmail || isUploading}
          className="pt-3.5"
          initialContent={signatureHtml}
        />
      </div>
    </div>
  );
};

export default NewEmailCard;
