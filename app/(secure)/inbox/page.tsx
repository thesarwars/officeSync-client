"use client";
import React, { useState } from "react";
import { HiOutlineMail } from "react-icons/hi";
import EmailTopbar from "@/components/modules/dashboard/inbox/EmailTopbar";
import EmailSidebar from "@/components/modules/dashboard/inbox/EmailSidebar";

const InboxPage = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const handleNewEmail = () => {
    console.log("New email clicked");
    // Future: Open new email modal/page
  };

  return (
    <div className="flex flex-col h-full">
      <EmailTopbar 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNewEmail={handleNewEmail}
      />
      
      <div className="flex flex-1">
        <EmailSidebar searchQuery={searchQuery} />
        
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center">
              <HiOutlineMail className="w-8 h-8 text-blue-500" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold text-gray-900">
                Welcome to your Inbox
              </h1>
              <p className="text-gray-600 max-w-md">
                Select an email from the sidebar to view its content and start managing your conversations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InboxPage;
