/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import SelectDropdown from "./SelectDropdown";
import EmailForm from "./EmailForm";
import EmailBodyEditor from "./EmailBodyEditor";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import { useSendEmailMutation } from "@/lib/api/emailApi";
import { useGetProfileSettingsQuery } from "@/lib/api/settingsApi";
import { toast } from "sonner";

interface NewEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: string; // "task" or "project"
  entityId: string;
  projectId?: string;
}

const NewEmailModal: React.FC<NewEmailModalProps> = ({ isOpen, onClose, entityType, entityId, projectId }) => {
  const [formData, setFormData] = useState({
    project: entityType === "project" ? entityId : (projectId || ""),
    task: entityType === "task" ? entityId : "",
    reminder: "",
    to: [] as string[],
    cc: [] as string[],
    bcc: [] as string[],
    subject: "",
    body: "",
    attachments: [] as File[],
  });
  
  const [resetKey, setResetKey] = useState(0);
  const [hasSetSignature, setHasSetSignature] = useState(false);
  
  const [sendEmail, { isLoading: isSending }] = useSendEmailMutation();

  // Fetch Profile Settings for signature
  const { data: profileSettings } = useGetProfileSettingsQuery({});
  const signature = profileSettings?.data?.signature;

  // Fetch Projects
  const { 
    data: projectsData, 
    isLoading: isProjectsLoading, 
    isError: isProjectsError 
  } = useGetAllProjectsQuery({});

  // Fetch Tasks for selected project
  const { 
    data: tasksData, 
    isLoading: isTasksLoading, 
    isError: isTasksError 
  } = useGetAllTasksQuery(
    formData.project ? { projectId: formData.project } : {},
    {}
  );

  const projectOptions = useMemo(() => {
    if (!projectsData) return [];
    return projectsData.map((p: { id: string | number; name: string; icon?: string | null }) => ({
      id: p.id.toString(),
      name: p.name,
      icon: p.icon,
    }));
  }, [projectsData]);

  const taskOptions = useMemo(() => {
    if (!tasksData) return [];
    return tasksData.map((t: { id: string | number; name: string }) => ({
      id: t.id.toString(),
      name: t.name,
    }));
  }, [tasksData]);

  const reminderOptions = useMemo(() => {
    return [1, 2, 3, 4, 5, 6].map((day) => ({
      id: `${day} day${day > 1 ? "s" : ""}`,
      name: `${day} day${day > 1 ? "s" : ""}`,
    }));
  }, []);

  const handleSubmit = async () => {
    if (formData.to.length === 0) {
      toast.error("Please add at least one recipient");
      return;
    }
    if (!formData.subject.trim()) {
      toast.error("Please enter a subject");
      return;
    }
    if (!formData.body.trim()) {
      toast.error("Please enter a message body");
      return;
    }

    try {
      let dueDateString: string | undefined = undefined;
      if (formData.reminder) {
        const days = parseInt(formData.reminder);
        if (!isNaN(days)) {
          const date = new Date();
          date.setDate(date.getDate() + days);
          dueDateString = date.toISOString();
        }
      }

      const payload: Record<string, any> = {
        toRecipients: formData.to.map((email) => ({ email })),
        ccRecipients: formData.cc.map((email) => ({ email })),
        bccRecipients: formData.bcc.map((email) => ({ email })),
        subject: formData.subject,
        body: formData.body,
        bodyType: "HTML",
        // importance: "normal",
        ...(entityType !== "task" && { projectId: formData?.project || undefined }),
        taskId: formData?.task || undefined,
      };

      if (dueDateString) {
        payload.followUpReminder = { dueDateString };
      }
      console.log("payload", payload);

   const res= await sendEmail(payload).unwrap();
   console.log("res", res);
      toast.success("Email sent successfully");
      
      // Reset form data and editor
      setFormData({
        project: entityType === "project" ? entityId : (projectId || ""),
        task: entityType === "task" ? entityId : "",
        reminder: "",
        to: [],
        cc: [],
        bcc: [],
        subject: "",
        body: "",
        attachments: [],
      });
      setResetKey(prev => prev + 1);

      onClose();
    } catch (error: unknown) {
      console.error("Failed to send email:", error);
      const apiError = error as { data?: { message?: string } };
      toast.error(apiError?.data?.message || "Failed to send email");
    }
  };

  // Set default signature when modal opens
  React.useEffect(() => {
    if (isOpen && signature && !hasSetSignature) {
      const signatureHtml = `<p><br></p><p><br></p>${signature}`;
      setFormData((prev) => ({ ...prev, body: signatureHtml }));
      setHasSetSignature(true);
    }
  }, [isOpen, signature, hasSetSignature]);

  // Reset signature toggle when modal closes
  React.useEffect(() => {
    if (!isOpen) {
      setHasSetSignature(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Glassmorphism Background */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
      />

      {/* Modal */}
      <div className="relative w-full max-w-4xl mx-4 p-4 sm:p-6 rounded-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">New Email</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form Section */}
        <div className="py-6 space-y-4">
          {/* Select Fields Row */}
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="flex flex-col lg:flex-row gap-4 w-full lg:w-auto">
              <SelectDropdown
                type="project"
                value={formData.project}
                options={projectOptions}
                isLoading={isProjectsLoading}
                isError={isProjectsError}
                disabled={entityType === "task"}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, project: value, task: "" }))
                }
              />
              <SelectDropdown
                type="task"
                value={formData.task}
                options={taskOptions}
                isLoading={isTasksLoading}
                isError={isTasksError}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, task: value }))
                }
              />
            </div>
            <div className="w-full sm:w-auto">
              <SelectDropdown
                type="reminder"
                value={formData.reminder}
                options={reminderOptions}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, reminder: value }))
                }
              />
            </div>
          </div>

          {/* Email Form */}
          <EmailForm
            to={formData.to}
            cc={formData.cc}
            bcc={formData.bcc}
            subject={formData.subject}
            onToChange={(to) => setFormData((prev) => ({ ...prev, to }))}
            onCcChange={(cc) => setFormData((prev) => ({ ...prev, cc }))}
            onBccChange={(bcc) => setFormData((prev) => ({ ...prev, bcc }))}
            onSubjectChange={(subject) =>
              setFormData((prev) => ({ ...prev, subject }))
            }
          />

          {/* Email Body Editor */}
          <EmailBodyEditor
            key={resetKey}
            content={formData.body}
            onContentChange={(body) =>
              setFormData((prev) => ({ ...prev, body }))
            }
            onAttachmentsChange={(attachments) =>
              setFormData((prev) => ({ ...prev, attachments }))
            }
            onSend={handleSubmit}
            isLoading={isSending}
          />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default NewEmailModal;
