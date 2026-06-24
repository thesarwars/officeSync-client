"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useRole } from "@/hooks/useRole";
import OwnerSidebar from "./OwnerSidebar";
import OwnerMobileSidebar from "./OwnerMobileSidebar";
import OwnerTopbar from "./OwnerTopbar";
import OwnerTopNavigation from "./OwnerTopNavigation";
import OwnerBottomNavigation from "./OwnerBottomNavigation";

const FullScreenLoader = () => (
  <div className="flex h-screen w-full items-center justify-center bg-gray-50">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />
  </div>
);

const OwnerLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const { user, isOwner } = useRole();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Only the owner may access the back-office. Redux is already rehydrated by
  // PersistGate at this point, so `user` is reliable here.
  useEffect(() => {
    if (user && !isOwner) {
      router.replace("/");
    }
  }, [user, isOwner, router]);

  if (!user || !isOwner) {
    return <FullScreenLoader />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 py-10 md:py-16 lg:py-0">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Suspense fallback={<div className="w-[250px]" />}>
          <OwnerSidebar />
        </Suspense>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Desktop Topbar */}
        <div className="hidden lg:block">
          <OwnerTopbar />
        </div>

        {/* Mobile top header */}
        <OwnerTopNavigation onMenuClick={() => setIsMobileSidebarOpen(true)} />

        {/* Mobile drawer */}
        <Suspense fallback={null}>
          <OwnerMobileSidebar
            isOpen={isMobileSidebarOpen}
            onClose={() => setIsMobileSidebarOpen(false)}
          />
        </Suspense>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 pt-20 lg:pt-6 pb-20 lg:pb-6">
          <Suspense fallback={<FullScreenLoader />}>{children}</Suspense>
        </main>

        {/* Mobile bottom nav */}
        <OwnerBottomNavigation />
      </div>
    </div>
  );
};

export default OwnerLayout;
