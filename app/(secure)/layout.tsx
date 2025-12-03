"use client";

import Sidebar from "@/components/modules/dashboard/sidebar/Sidebar";
import Topbar from "@/components/modules/dashboard/Topbar";
import TopNavigation from "@/components/modules/dashboard/mobile/TopNavigation";
import BottomNavigation from "@/components/modules/dashboard/mobile/BottomNavigation";
import MobileSidebar from "@/components/modules/dashboard/mobile/MobileSidebar";
import SearchModal from "@/components/modules/dashboard/mobile/SearchModal";
import CreateProjectDrawer from "@/components/modules/dashboard/allProjects/CreateProjectDrawer";
import React, { useState } from "react";
import { usePathname } from "next/navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);

  // Mock projects data - will be replaced with API data
  const projects = [
    { id: 1, name: "Project 01" },
    { id: 2, name: "Project 02" },
    { id: 3, name: "Project 03" },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Desktop Sidebar - Hidden on mobile/tablet */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Desktop Topbar - Hidden on mobile/tablet */}
        <div className="hidden lg:block">
          <Topbar />
        </div>

        {/* Mobile TopNavigation - Visible on mobile/tablet only */}
        <TopNavigation
          onMenuClick={() => setIsMobileSidebarOpen(true)}
          onSearchClick={() => setIsSearchModalOpen(true)}
        />

        {/* Mobile SearchModal */}
        <SearchModal
          isOpen={isSearchModalOpen}
          onClose={() => setIsSearchModalOpen(false)}
        />

        {/* Mobile Sidebar */}
        <MobileSidebar
          isOpen={isMobileSidebarOpen}
          onClose={() => setIsMobileSidebarOpen(false)}
          onOpenCreateProject={() => setIsCreateProjectOpen(true)}
          projects={projects}
          pathname={pathname}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-0 md:pt-16  lg:bg-gray-50 bg-white  lg:pt-5 pb-24 lg:pb-5">
          {children}
        </main>

        {/* Mobile BottomNavigation - Visible on mobile/tablet only */}
        <BottomNavigation />
      </div>

      {/* Create Project Drawer */}
      <CreateProjectDrawer
        isOpen={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
      />
    </div>
  );
}
