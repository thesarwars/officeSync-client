"use client";
import EmailSidebar from "@/components/modules/dashboard/inbox/EmailSidebar";
import EmailTopbar from "@/components/modules/dashboard/inbox/EmailTopbar";
import NewEmailCard from "@/components/modules/dashboard/inbox/NewEmailCard";
import React, { useState } from "react";
import { usePathname } from "next/navigation";

const InboxLayout = ({ children }: { children: React.ReactNode }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewEmail, setShowNewEmail] = useState(false);
  const pathname = usePathname();

  const handleNewEmail = () => {
    setShowNewEmail(true);
  };

  // Check if we're on a dynamic route (e.g., /inbox/[id])
  const isDetailRoute = pathname !== "/inbox";

  return (
    <div className="h-full bg-gray-50 pt-20 pb-16 lg:pt-0 lg:pb-0 p-2 sm:p-4 flex flex-col overflow-hidden">
      {/* Fixed Email Topbar - Hidden on mobile when showing NewEmail */}
      <div className={`shrink-0 ${showNewEmail ? "lg:block hidden" : ""}`}>
        <EmailTopbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNewEmail={handleNewEmail}
        />
      </div>

      {/* Scrollable Content Area */}
      <div className={`flex gap-2 sm:gap-4 mt-2 sm:mt-4 flex-1 overflow-hidden ${showNewEmail ? "lg:flex hidden" : ""}`}>
        {/* EmailSidebar - Hidden on mobile when on detail route or showing new email */}
        <div className={`w-full lg:w-80 ${isDetailRoute ? "hidden lg:block" : "block"}`}>
          <EmailSidebar searchQuery={searchQuery} />
        </div>

        {/* Content Area - Show on desktop always, show on mobile only when on detail route */}
        <div className={`${isDetailRoute ? "flex" : "hidden lg:flex"} flex-1 w-full bg-white rounded-lg overflow-hidden`}>
          {showNewEmail ? (
            <NewEmailCard onClose={() => setShowNewEmail(false)} />
          ) : (
            children
          )}
        </div>
      </div>

      {/* NewEmailCard - Full screen overlay on mobile, preserving navigation */}
      {showNewEmail && (
        <div className="lg:hidden fixed top-0 left-0 right-0 bottom-16 z-40 bg-white overflow-hidden">
          <NewEmailCard onClose={() => setShowNewEmail(false)} />
        </div>
      )}
    </div>
  );
};

export default InboxLayout;
