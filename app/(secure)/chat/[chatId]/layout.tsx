"use client";

import TopNavigation from "@/components/modules/dashboard/mobileNavigation/TopNavigation";
import BottomNavigation from "@/components/modules/dashboard/mobileNavigation/BottomNavigation";
import MobileSidebar from "@/components/modules/dashboard/mobileNavigation/MobileSidebar";
import SearchModal from "@/components/modules/dashboard/mobileNavigation/SearchModal";
import React, { useState, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";

export default function ChatLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

    const { data: projectsResponse, isLoading, isError } = useGetAllProjectsQuery({});
    const projects = useMemo(() => {
        if (!projectsResponse) return [];
        const resp = projectsResponse as unknown as { pages?: Array<{ data: unknown[] } | unknown[]> };
        if (resp.pages) {
            return resp.pages.flatMap((page: unknown[] | { data: unknown[] }) => 
                Array.isArray(page) ? page : (page.data || [])
            );
        }
        const dataResp = projectsResponse as unknown as { data?: unknown[] } | unknown[];
        return Array.isArray(dataResp) ? dataResp : (dataResp.data || []);
    }, [projectsResponse]);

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
                isLoading={isLoading}
                isError={isError}
                pathname={pathname}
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
