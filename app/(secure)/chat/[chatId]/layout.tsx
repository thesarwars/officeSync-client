"use client";

// import TopNavigation from "@/components/modules/dashboard/mobileNavigation/TopNavigation";
// import BottomNavigation from "@/components/modules/dashboard/mobileNavigation/BottomNavigation";
// import MobileSidebar from "@/components/modules/dashboard/mobileNavigation/MobileSidebar";
// import SearchModal from "@/components/modules/dashboard/mobileNavigation/SearchModal";
// import CreateProjectDrawer from "@/components/modules/dashboard/allProjects/CreateProjectDrawer";
// import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
// import CreateTeamModal from "@/components/modules/dashboard/settings/Teams/CreateTeamModal";
// import MemberModal from "@/components/modules/dashboard/settings/Members/MemberModal";
// import React, { useState, useMemo } from "react";
// import { usePathname } from "next/navigation";
// import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";

export default function ChatLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // const pathname = usePathname();
    // const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    // const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
    // const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
    // const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
    // const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
    // const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
    // const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);

    // const onOpenQuickTaskDrawer = (projectId: string) => {
    //     setSelectedProjectId(projectId);
    //     setIsCreateTaskOpen(true);
    // };


    //  const { data: projectsResponse, isLoading, isError } = useGetAllProjectsQuery({
    //    limit: 3,
    //    page: 1,
    //    });
     
    //  const projects = useMemo(() => {
    //    if (!projectsResponse) return [];
    //    return Array.isArray(projectsResponse) ? projectsResponse : (projectsResponse?.data || []);
    //  }, [projectsResponse]);

    return (
        <div className="flex flex-col h-screen bg-white">
            {/* Mobile TopNavigation */}
            {/* <TopNavigation
                onMenuClick={() => setIsMobileSidebarOpen(true)}
                onSearchClick={() => setIsSearchModalOpen(true)}
            /> */}

            {/* Mobile SearchModal */}
            {/* <SearchModal
                isOpen={isSearchModalOpen}
                onClose={() => setIsSearchModalOpen(false)}
            /> */}

            {/* Mobile Sidebar */}
            {/* <MobileSidebar
                isOpen={isMobileSidebarOpen}
                onClose={() => setIsMobileSidebarOpen(false)}
                onOpenCreateProject={() => setIsCreateProjectOpen(true)}
                onOpenCreateTask={() => setIsCreateTaskOpen(true)}
                onOpenCreateTeam={() => setIsCreateTeamOpen(true)}
                onOpenMemberModal={() => setIsMemberModalOpen(true)}
                onOpenQuickTask={onOpenQuickTaskDrawer}
                projects={projects}
                isLoading={isLoading}
                isError={isError}
                pathname={pathname}
            /> */}

            {/* Chat Content - Fixed position with calculated height */}
            <main className="fixed top-16 bottom-16 left-0 right-0 lg:hidden overflow-hidden">
                {children}
            </main>

            {/* Mobile BottomNavigation */}
            {/* <BottomNavigation /> */}

            {/* Create Project Drawer */}
            {/* {isCreateProjectOpen && (
                <CreateProjectDrawer
                    isOpen={isCreateProjectOpen}
                    onClose={() => setIsCreateProjectOpen(false)}
                />
            )} */}

            {/* Create Task Drawer */}
            {/* <CreateTaskDrawer
                isOpen={isCreateTaskOpen}
                onClose={() => {
                    setIsCreateTaskOpen(false);
                    setSelectedProjectId(undefined);
                }}
                projectId={selectedProjectId}
            /> */}

       

            {/* Create Team Modal */}
            {/* <CreateTeamModal
                isOpen={isCreateTeamOpen}
                onClose={() => setIsCreateTeamOpen(false)}
            /> */}

            {/* Member Modal */}
            {/* <MemberModal
                isOpen={isMemberModalOpen}
                onClose={() => setIsMemberModalOpen(false)}
            /> */}
        </div>
    );
}
