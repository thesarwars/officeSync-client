"use client";
import EmailSidebar from "@/components/modules/dashboard/inbox/EmailSidebar";
import EmailTopbar from "@/components/modules/dashboard/inbox/EmailTopbar";
import NewEmailCard from "@/components/modules/dashboard/inbox/NewEmailCard";
import React, { useState } from "react";

const InboxLayout = ({ children }: { children: React.ReactNode }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewEmail, setShowNewEmail] = useState(false);

  const handleNewEmail = () => {
    setShowNewEmail(true);
  };

  // Determine if we should show new email - always show when showNewEmail is true
  const shouldShowNewEmail = showNewEmail;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <EmailTopbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNewEmail={handleNewEmail}
      />
      <div className="flex gap-4 mt-4">
        <EmailSidebar searchQuery={searchQuery} />
        <div className="flex-1 bg-white rounded-lg">
          {shouldShowNewEmail ? (
            <NewEmailCard onClose={() => setShowNewEmail(false)} />
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
};

export default InboxLayout;
