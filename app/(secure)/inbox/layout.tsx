import EmailSidebar from "@/components/modules/dashboard/inbox/EmailSidebar";
import React from "react";

const InboxLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-gray-900">Inbox</h1>
      </div>
      <div className="flex gap-4">
        {/* Email Sidebar */}
        <EmailSidebar />

        {/* Email Content */}
        <div className="flex-1 bg-white rounded-lg">{children}</div>
      </div>
    </div>
  );
};

export default InboxLayout;
