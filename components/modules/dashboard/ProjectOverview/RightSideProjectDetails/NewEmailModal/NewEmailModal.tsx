"use client";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import SelectDropdown from "./SelectDropdown";
import EmailForm from "./EmailForm";
import EmailBodyEditor from "./EmailBodyEditor";

interface NewEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NewEmailModal: React.FC<NewEmailModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    project: "1", // Default Project1 selected
    task: "",
    reminder: "",
    to: [] as string[],
    cc: [] as string[],
    bcc: [] as string[],
    subject: "",
    body: "",
    attachments: [] as File[],
  });

  const handleSubmit = () => {
    console.log("Form Data:", formData);
  };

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
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <SelectDropdown
                type="project"
                value={formData.project}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, project: value }))
                }
              />
              <SelectDropdown
                type="task"
                value={formData.task}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, task: value }))
                }
              />
            </div>
            <SelectDropdown
              type="reminder"
              value={formData.reminder}
              onChange={(value) =>
                setFormData((prev) => ({ ...prev, reminder: value }))
              }
            />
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
            content={formData.body}
            onContentChange={(body) =>
              setFormData((prev) => ({ ...prev, body }))
            }
            onAttachmentsChange={(attachments) =>
              setFormData((prev) => ({ ...prev, attachments }))
            }
            onSend={handleSubmit}
          />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default NewEmailModal;
