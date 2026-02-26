"use client";
import React, { useState } from "react";
import { Mail } from "lucide-react";

import { useGetLinkedEmailsQuery } from "@/lib/api/projectsApi";
import { useGetLinkedMessagesQuery } from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import EmptyStateComponent from "@/components/shared/EmptyStateComponent";
import ErrorStateComponent from "@/components/shared/ErrorStateComponent";
import ProjectEmailList from "./ProjectEmailList";
import TaskMessageList from "./TaskMessageList";
import EmailDetailsComponent from "../../inbox/EmailDetailsComponent";
import SingleMessageCard from "./SingleMessageCard";

interface AllEmailsComponentProps {
  entityId: string;
  entityType: "project" | "task";
}

const AllEmailsComponent: React.FC<AllEmailsComponentProps> = ({
  entityId,
  entityType,
}) => {
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(
    null
  );

  // Queries
  const {
    data: projectEmails,
    isLoading: isProjectLoading,
    error: projectError,
    refetch: refetchProjectEmails,
  } = useGetLinkedEmailsQuery(entityId, { skip: entityType !== "project" });

  const {
    data: taskMessages,
    isLoading: isTaskLoading,
    error: taskError,
    refetch: refetchTaskMessages,
  } = useGetLinkedMessagesQuery(entityId, { skip: entityType !== "task" });


//   const {
//   data: projectEmails,
//   isLoading: isProjectLoading,
//   error: projectError,
//   refetch: refetchProjectEmails,
// } = useGetLinkedEmailsQuery(entityId, { 
//   skip: entityType !== "project",
//   refetchOnFocus: true,       
//   refetchOnReconnect: true,   
// });

// const {
//   data: taskMessages,
//   isLoading: isTaskLoading,
//   error: taskError,
//   refetch: refetchTaskMessages,
// } = useGetLinkedMessagesQuery(entityId, { 
//   skip: entityType !== "task",
//   refetchOnFocus: true,      
//   refetchOnReconnect: true,  
// });

  const emails = entityType === "project" ? projectEmails : taskMessages;
  const isLoading = entityType === "project" ? isProjectLoading : isTaskLoading;
  const error = entityType === "project" ? projectError : taskError;
  const refetch =
    entityType === "project" ? refetchProjectEmails : refetchTaskMessages;

  // Handle email click for projects
  const handleEmailClick = (conversationId: string) => {
    setSelectedConversationId(conversationId);
  };

  // Handle message click for tasks
  const handleMessageClick = (messageId: string) => {
    setSelectedMessageId(messageId);
  };

  // Handle close detail view
  const handleCloseDetail = () => {
    setSelectedConversationId(null);
    setSelectedMessageId(null);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <ErrorStateComponent
        message={`Failed to load ${entityType === "project" ? "emails" : "messages"}. Please try again.`}
        onRetry={refetch}
      />
    );
  }

  // Empty state
  if (!emails || emails?.length === 0) {
    return (
      <EmptyStateComponent
        title={`No ${entityType === "project" ? "emails" : "messages"} linked`}
        message={`Link ${entityType === "project" ? "emails" : "messages"} to this ${entityType} to see them here.`}
        icon={<Mail className="w-10 h-10" />}
      />
    );
  }

  if (entityType === "project" && selectedConversationId) {
    return (
      <div className="flex flex-col h-full bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <EmailDetailsComponent
            conversationId={selectedConversationId}
            hideActions={true}
            onBack={() => setSelectedConversationId(null)}
            projectId={entityId}
          />
        </div>
      </div>
    );
  }

  // Show SingleMessageCard for task messages
  if (entityType === "task" && selectedMessageId) {
    const selectedMessage = taskMessages?.find(
      (item: { message: { id: string } }) =>
        item.message.id === selectedMessageId
    );

    if (selectedMessage) {
      return (
        <SingleMessageCard
          message={selectedMessage.message}
          onClose={handleCloseDetail}
        />
      );
    }
  }

  // Show list view
  return (
    <div className="bg-white">
      {entityType === "project" ? (
        <ProjectEmailList
          emails={emails}
          projectId={entityId}
          onEmailClick={handleEmailClick}
        />
      ) : (
        <TaskMessageList
          messages={emails}
          taskId={entityId}
          onMessageClick={handleMessageClick}
        />
      )}
    </div>
  );
};

export default AllEmailsComponent;
