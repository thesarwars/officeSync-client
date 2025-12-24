"use client";
import EmailSidebar from "@/components/modules/dashboard/inbox/EmailSidebar";
import EmailTopbar from "@/components/modules/dashboard/inbox/EmailTopbar";
import NewEmailCard from "@/components/modules/dashboard/inbox/NewEmailCard";
import React, { useState, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useGetOutlookIntegrationStatusQuery } from "@/lib/api/integrationApi";
import { Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";

const InboxLayoutContent = ({ children }: { children: React.ReactNode }) => {
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("scsearchQuery") || "");
  const [showNewEmail, setShowNewEmail] = useState(false);
  const pathname = usePathname();
  const user = useSelector((state: RootState) => state.user.user);
  const userEmail = user?.email || "";

  React.useEffect(() => {
    setSearchQuery(searchParams.get("scsearchQuery") || "");
  }, [searchParams]);

  

  const handleNewEmail = () => {
    setShowNewEmail(true);
  };

  const { data: statusData, isLoading } = useGetOutlookIntegrationStatusQuery({ type: "ms_outlook" });
  const isConnected = statusData?.data?.connected;
//  console.log("statusData",statusData);
  // Check if we're on a dynamic route (e.g., /inbox/[id])
  const isDetailRoute = pathname !== "/inbox";

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="h-full bg-gray-50 flex flex-col overflow-hidden">
        <main className="flex-1 p-4">
          {children}
        </main>
      </div>
    );
  }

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
          <NewEmailCard onClose={() => setShowNewEmail(false)} fromEmail={userEmail} />
        </div>
      )}
    </div>
  );
};

const InboxLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <Suspense fallback={
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    }>
      <InboxLayoutContent>{children}</InboxLayoutContent>
    </Suspense>
  );
};

export default InboxLayout;
