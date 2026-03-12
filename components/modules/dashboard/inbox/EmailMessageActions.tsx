"use client";
import React from "react";
import { LuReply, LuReplyAll } from "react-icons/lu";
import { IoReturnUpForward } from "react-icons/io5";
import EmailActionDropdown from "./EmailActionDropdown";

interface EmailMessageActionsProps {
  messageId: string;
  conversationId: string;
  subject: string;
  onReply: () => void;
  onReplyAll: () => void;
  onForward: () => void;
  onCreateTask: () => void;
}

const EmailMessageActions = ({
  messageId,
  conversationId,
  subject,
  onReply,
  onReplyAll,
  onForward,
  onCreateTask,
}: EmailMessageActionsProps) => {
  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <button
        onClick={onReply}
        className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md shrink-0 transition-colors"
        title="Reply"
      >
        <LuReply className="w-4 h-4 text-gray-600" />
      </button>

      <button
        onClick={() => onReplyAll()}
        className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md shrink-0 transition-colors"
        title="Reply All"
      >
        <LuReplyAll className="w-4 h-4 text-gray-600" />
      </button>

      <button
        onClick={onForward}
        className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md shrink-0 transition-colors"
        title="Forward"
      >
        <IoReturnUpForward className="w-4 h-4 text-gray-600" />
      </button>

      <EmailActionDropdown 
        messageId={messageId} 
        conversationId={conversationId}
        subject={subject} 
        onCreateTask={onCreateTask}
      />
    </div>
  );
};

export default EmailMessageActions;
