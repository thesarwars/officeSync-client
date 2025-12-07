"use client";

import TopNavigation from "@/components/modules/dashboard/mobileNavigation/TopNavigation";
import BottomNavigation from "@/components/modules/dashboard/mobileNavigation/BottomNavigation";
import SearchModal from "@/components/modules/dashboard/mobileNavigation/SearchModal";
import React, { useState } from "react";

export default function ChatLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

    return (
        <div className="flex flex-col h-screen bg-white">
            {/* Mobile TopNavigation */}
            <TopNavigation
                onMenuClick={() => { }} // No menu in chat view
                onSearchClick={() => setIsSearchModalOpen(true)}
            />

            {/* Mobile SearchModal */}
            <SearchModal
                isOpen={isSearchModalOpen}
                onClose={() => setIsSearchModalOpen(false)}
            />

            {/* Chat Content - Fixed position with calculated height */}
            <main className="fixed top-16 bottom-16 left-0 right-0 lg:hidden overflow-hidden">
                {children}
            </main>

            {/* Mobile BottomNavigation */}
            <BottomNavigation />
        </div>
    );
}
