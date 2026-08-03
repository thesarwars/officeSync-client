"use client";

import Sidebar from "@/components/modules/dashboard/sidebar/Sidebar";
import GuestSidebar from "@/components/modules/dashboard/sidebar/GuestSidebar";
import GuestBottomNavigation from "@/components/modules/dashboard/mobileNavigation/GuestBottomNavigation";
import {
  GuestRouteGuard,
  useIsGuestAllowedRoute,
} from "@/components/modules/dashboard/GuestRouteGuard";
import { GuestTopbar } from "@/components/modules/dashboard/GuestTopbar";
import { useRole } from "@/hooks/useRole";
import Topbar from "@/components/modules/dashboard/Topbar";
import TopNavigation from "@/components/modules/dashboard/mobileNavigation/TopNavigation";
import BottomNavigation from "@/components/modules/dashboard/mobileNavigation/BottomNavigation";
import MobileSidebar from "@/components/modules/dashboard/mobileNavigation/MobileSidebar";
import SearchModal from "@/components/modules/dashboard/mobileNavigation/SearchModal";
import CreateProjectDrawer from "@/components/modules/dashboard/allProjects/CreateProjectDrawer";
import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
import CreateTaskWithAllFieldsModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";
import CreateTeamModal from "@/components/modules/dashboard/settings/Teams/CreateTeamModal";
import MemberModal from "@/components/modules/dashboard/settings/Members/MemberModal";
import React, { useState, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";

import { ProjectDataProvider } from "@/components/modules/dashboard/allProjects/ProjectDataContext";
import { TaskDataProvider } from "@/components/modules/dashboard/allTasks/TaskDataContext";
import { SocketProvider } from "@/providers/socket-provider";
import { NotificationListener } from "@/components/listeners/notification-listener";
import { ReminderListener } from "@/components/listeners/reminder-listener";
import { EmailListener } from "@/components/listeners/email-listener";
import { ChatListener } from "@/components/listeners/chat-listener";
import { ConnectionStatus } from "@/components/shared/ConnectionStatus";
import { PresenceProvider } from "@/providers/presence-provider";
import { ChatManagerProvider } from "@/components/modules/dashboard/chat/ChatManagerContext";
import { ChatManager } from "@/components/modules/dashboard/chat/ChatManager";
// import { SocketDebugPanel } from "@/components/debug/socket-debug-panel";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

// Inside DashboardLayout
// const layoutRenderCount = useRef(0);

// useEffect(() => {
//   layoutRenderCount.current++;
//   console.log(`🏠 LAYOUT Rendered: ${layoutRenderCount.current} times`);
// }); // No dependency array means it runs on EVERY render
// console.log("layout rendered")

  
  const pathname = usePathname();
  const { isGuest } = useRole();
  const isGuestAllowedRoute = useIsGuestAllowedRoute();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isCreateTaskAllFieldsOpen, setIsCreateTaskAllFieldsOpen] = useState(false);
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);

  const onOpenQuickTask = (projectId: string) => {
    setSelectedProjectId(projectId);
    setIsCreateTaskAllFieldsOpen(true);
  };

  const onOpenQuickTaskDrawer = (projectId: string) => {
    setSelectedProjectId(projectId);
    setIsCreateTaskOpen(true);
  };

  const { data: projectsResponse, isLoading, isError } = useGetAllProjectsQuery({
    limit: 3,
    page: 1,
    });
  
  const projectsData = useMemo(() => {
    if (!projectsResponse) return [];
    return Array.isArray(projectsResponse) ? projectsResponse : (projectsResponse?.data || []);
  }, [projectsResponse]);


  // console.log("projectsData", projectsData);

  

  return (
    <SocketProvider>
      <PresenceProvider>
        <ChatManagerProvider>
          <ProjectDataProvider>
            <TaskDataProvider>
            <div className="flex h-screen overflow-hidden bg-gray-50">
              {/* Keep a guest inside the routes they can use (UX guard; the backend enforces access). */}
              <GuestRouteGuard />

              {/* Desktop Sidebar - Hidden on mobile/tablet. Guests get a Projects+Tasks-only shell. */}
              {isGuest ? (
                <GuestSidebar />
              ) : (
                <div className="hidden lg:block">
                  <Sidebar
                    projects={projectsData}
                    isLoading={isLoading}
                    isError={isError}
                    onOpenCreateProject={() => setIsCreateProjectOpen(true)}
                    onOpenCreateTask={() => setIsCreateTaskAllFieldsOpen(true)}
                    onOpenCreateTeam={() => setIsCreateTeamOpen(true)}
                    onOpenMemberModal={() => setIsMemberModalOpen(true)}
                    onOpenQuickTask={onOpenQuickTask}
                  />
                </div>
              )}

              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Desktop Topbar - Hidden on mobile/tablet. The member Topbar
                    carries search/notifications/chat/create-reminder + a member-only
                    unread query that 403s for guests, so guests get a minimal bar. */}
                <div className="hidden lg:block">
                  {isGuest ? <GuestTopbar /> : <Topbar />}
                </div>

                {/* Mobile TopNavigation - Visible on mobile/tablet only */}
                {!isGuest && (
                  <TopNavigation
                    onMenuClick={() => setIsMobileSidebarOpen(true)}
                    onSearchClick={() => setIsSearchModalOpen(true)}
                  />
                )}

                {/* Mobile SearchModal */}
                <SearchModal
                  isOpen={isSearchModalOpen}
                  onClose={() => setIsSearchModalOpen(false)}
                />

                {/* Mobile Sidebar — member-only chrome/queries, so not for guests. */}
                {!isGuest && (
                  <MobileSidebar
                    isOpen={isMobileSidebarOpen}
                    onClose={() => setIsMobileSidebarOpen(false)}
                    onOpenCreateProject={() => setIsCreateProjectOpen(true)}
                    projects={projectsData}
                    isLoading={isLoading}
                    isError={isError}
                    pathname={pathname}
                    onOpenCreateTask={() => setIsCreateTaskOpen(true)}
                    onOpenCreateTeam={() => setIsCreateTeamOpen(true)}
                    onOpenMemberModal={() => setIsMemberModalOpen(true)}
                    onOpenQuickTask={onOpenQuickTaskDrawer}
                  />
                )}

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto p-0 md:pt-16 lg:pt-6 pb-16 lg:pb-6">
                  <ConnectionStatus />
                  {/* Withheld rather than mounted-then-redirected: GuestRouteGuard's redirect
                      runs from an effect, i.e. after the first paint, so a guest deep-linking
                      a member-only URL would otherwise mount that page, fire queries the
                      backend is certain to 403, and flash a permission error for a page they
                      are being navigated away from anyway. */}
                  {isGuestAllowedRoute ? children : null}
                </main>

                {/* Mobile BottomNavigation - member-only nav + unread queries, so not for guests. */}
                {isGuest ? <GuestBottomNavigation /> : <BottomNavigation />}
              </div>

               {/* Create Project Drawer */}
              {isCreateProjectOpen && (
                <CreateProjectDrawer
                  isOpen={isCreateProjectOpen}
                  onClose={() => setIsCreateProjectOpen(false)}
                />
              )}

              {/* Create Task Drawer */}
              {/* Create Task Drawer */}
              <CreateTaskDrawer
                isOpen={isCreateTaskOpen}
                onClose={() => {
                  setIsCreateTaskOpen(false);
                  setSelectedProjectId(undefined);
                }}
                projectId={selectedProjectId}
              />

              {/* Create New Task Modal With all Fields */}
              <CreateTaskWithAllFieldsModal
                isOpen={isCreateTaskAllFieldsOpen}
                onClose={() => {
                  setIsCreateTaskAllFieldsOpen(false);
                  setSelectedProjectId(undefined);
                }}
                projectId={selectedProjectId}
              />

              {/* Create Team Modal */}
              <CreateTeamModal
                isOpen={isCreateTeamOpen}
                onClose={() => setIsCreateTeamOpen(false)}
              />

              {/* Member Modal */}
              <MemberModal
                isOpen={isMemberModalOpen}
                onClose={() => setIsMemberModalOpen(false)}
              />

              {/* WebSocket Listeners */}
              <NotificationListener />
              <ReminderListener />
              <EmailListener />
              <ChatListener />
              
              {/* Debug Panel (Development Only) */}
              {/* <SocketDebugPanel /> */}

              <ChatManager />
            </div>
          </TaskDataProvider>
        </ProjectDataProvider>
      </ChatManagerProvider>
    </PresenceProvider>
    </SocketProvider>
  );
}