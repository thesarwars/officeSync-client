"use client";

import TopNavigation from "@/components/modules/dashboard/mobileNavigation/TopNavigation";
import BottomNavigation from "@/components/modules/dashboard/mobileNavigation/BottomNavigation";
import MobileSidebar from "@/components/modules/dashboard/mobileNavigation/MobileSidebar";
import SearchModal from "@/components/modules/dashboard/mobileNavigation/SearchModal";
import React, { useState } from "react";
import { usePathname } from "next/navigation";

export default function ChatsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

    // Mock projects data - will be replaced with API data
    const projects = [
        { id: 1, name: "Project 01" },
        { id: 2, name: "Project 02" },
        { id: 3, name: "Project 03" },
    ];

    return (
        <div className="flex flex-col h-screen bg-white">
            {/* Mobile TopNavigation */}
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
                onOpenCreateProject={() => { }}
                projects={projects}
                pathname={pathname}
            />

            {/* Main Content - Fixed position with calculated height */}
            <main className="fixed top-16 bottom-16 left-0 right-0 lg:hidden overflow-hidden">
                {children}
            </main>

            {/* Mobile BottomNavigation */}
            <BottomNavigation />
        </div>
    );
}
