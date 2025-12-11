"use client";

import { HiOutlineMail } from "react-icons/hi";

const InboxPage = () => {
  return (
    // Hidden on mobile (sidebar shows instead), visible on desktop
    <div className="hidden lg:flex flex-col h-full mx-auto">
      <div className="flex flex-1">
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
                Your inbox is ready. Start managing your conversations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InboxPage;
