"use client";
import React, { useState } from "react";
import Image from "next/image";
import moment from "moment";
import { useGetLinkedEmailsQuery } from "@/lib/api/projectsApi";
import { useGetLinkedMessagesQuery } from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import MessageSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Message";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";

interface EmailMessage {
  id: string;
  subject: string;
  sender: {
    displayName: string;
    email: string;
    avatarUrl?: string;
  };
  body: string;
  receivedAt: string;
  conversationId: string;
}

interface AllEmailsComponentProps {
  entityId: string;
  entityType: "project" | "task";
}

const AllEmailsComponent: React.FC<AllEmailsComponentProps> = ({
  entityId,
  entityType,
}) => {
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  // Queries
  const {
    data: projectEmails,
    isLoading: isProjectLoading,
    error: projectError,
  } = useGetLinkedEmailsQuery(entityId, { skip: entityType !== "project" });

  const {
    data: taskMessages,
    isLoading: isTaskLoading,
    error: taskError,
  } = useGetLinkedMessagesQuery(entityId, { skip: entityType !== "task" });

  const emails = entityType === "project" ? projectEmails : taskMessages;
  const isLoading = entityType === "project" ? isProjectLoading : isTaskLoading;
  const error = entityType === "project" ? projectError : taskError;

  const handleConvertToTask = (email: EmailMessage) => {
    console.log("Converting email to task:", email.id);
    setIsTaskModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-red-500">
        <p>Error loading emails. Please try again later.</p>
      </div>
    );
  }

  if (!emails || emails.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="flex justify-center mb-4">
          <MessageSVGComponent />
        </div>
        <p>No emails to display</p>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="divide-y divide-gray-200">
        {emails.map((email: EmailMessage) => (
          <div
            key={email.id}
            className="py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start gap-3 px-4">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                {email.sender?.avatarUrl ? (
                  <Image
                    src={email.sender.avatarUrl}
                    alt={email.sender.displayName}
                    width={40}
                    height={40}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserIconSVGComponent className="w-5 h-5 text-gray-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div className="flex flex-col">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">
                      {email.sender?.displayName || email.sender?.email || "Unknown Sender"}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {email.receivedAt &&
                        moment(email.receivedAt).format("ddd, MMM D, hh:mm A")}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleConvertToTask(email)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <span className="text-sm">+</span>
                      Convert to task
                    </button>
                  </div>
                </div>

                <h4 className="text-sm font-medium text-gray-900 mb-1 truncate">
                  {email.subject}
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                  {email.body.replace(/<[^>]*>?/gm, "")}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Task Modal */}
      <CreateNewTaskModalWithFewFields
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        // You might want to pass initial task data from the email
        // initialData={{ name: selectedEmail?.subject, description: selectedEmail?.body }}
      />
    </div>
  );
};

export default AllEmailsComponent;
