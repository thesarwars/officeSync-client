"use client";
import React, { useState } from "react";
import Image from "next/image";
import moment from "moment";
import { toast } from "sonner";

import { useUnlinkEmailFromProjectMutation } from "@/lib/api/projectsApi";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { useRole } from "@/hooks/useRole";

interface ProjectEmailListProps {
  emails: Array<{
    id: string;
    projectId: string;
    conversation: {
      id: string;
      subject: string;
      preview: string;
      from: {
        email: string;
        name: string;
      };
      hasAttachments: boolean;
      isRead: boolean;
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
  projectId: string;
  onEmailClick: (conversationId: string) => void;
}

const ProjectEmailList: React.FC<ProjectEmailListProps> = ({
  emails,
  projectId,
  onEmailClick,
}) => {
  const { user, isAdminOrOwner, isMember } = useRole();
  const [unlinkEmail, { isLoading: isUnlinking }] =
    useUnlinkEmailFromProjectMutation();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<{
    conversationId: string;
    subject: string;
  } | null>(null);

  const handleUnlinkClick = (conversationId: string, subject: string) => {
    setSelectedEmail({ conversationId, subject });
    setIsDeleteModalOpen(true);
  };

  const handleUnlink = async () => {
    if (!selectedEmail) return;

    try {
      await unlinkEmail({
        id: projectId,
        conversationId: selectedEmail.conversationId,
      }).unwrap();

      // 204 No Content means success
      toast.success("Email unlinked successfully");
      setIsDeleteModalOpen(false);
      setSelectedEmail(null);
    } catch (err: unknown) {
      console.error("Failed to unlink email", err);
      toast.error("An error occurred while unlinking the email");
    }
  };

  return (
    <>
      <div className="divide-y divide-gray-200">
        {emails?.map((email) => (
          <div
            key={email?.id}
            className="py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start gap-3 px-4">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                {email?.linkedBy?.avatarUrl ? (
                  <Image
                    src={email?.linkedBy?.avatarUrl}
                    alt={email?.linkedBy?.displayName}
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
                        {email?.linkedBy?.displayName ||
                          email?.linkedBy?.email ||
                          "Unknown Sender"}
                      </h3>
                      {!email?.conversation?.isRead && (
                        <span className="w-2 h-2 bg-blue-600 rounded-full shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-gray-500">
                      {email?.linkedAt &&
                        moment(email?.linkedAt).format(
                          "ddd, MMM D, hh:mm A"
                        )}
                    </span>
                  </div>

                  { (isAdminOrOwner || (isMember && user?.id === email?.linkedBy?.id)) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnlinkClick(
                          email?.conversation?.id,
                          email?.conversation?.subject
                        );
                      }}
                      className="shrink-0 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200 hover:border-red-300"
                      title="Unlink email"
                    >
                      Unlink
                    </button>
                  )}
                </div>

                <div
                  onClick={() => onEmailClick(email?.conversation?.id)}
                  className="cursor-pointer"
                >
                  <h4 className="text-sm font-medium text-gray-900 mb-1 truncate">
                    {email?.conversation?.subject || "(No Subject)"}
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                    {email?.conversation?.preview}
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
        title="Unlink Email"
        message={`Are you sure you want to unlink "${selectedEmail?.subject || "this email"}" from this project?`}
        isLoading={isUnlinking}
      />
    </>
  );
};

export default ProjectEmailList;
