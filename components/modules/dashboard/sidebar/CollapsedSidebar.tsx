/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { IoChevronForwardOutline, IoSendOutline } from "react-icons/io5";
import { useRole } from "@/hooks/useRole";
import BackOfficeIcon from "./BackOfficeIcon";
import Image from "next/image";
import Link from "next/link";
import smallLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import MenuItem from "./MenuItem";
import WorkspaceSwitcher from "./WorkspaceSwitcher";

// Dashboard SVG components
import GraphAssignSVGComponent from "@/public/assets/dashboard-svg/GraphAssign";
import InboxSVGComponent from "@/public/assets/dashboard-svg/Inbox";
import CalenderSVGComponent from "@/public/assets/dashboard-svg/Calender";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import TeamsSVGComponent from "@/public/assets/dashboard-svg/Teams";
import MembersSVGComponent from "@/public/assets/dashboard-svg/Members";
import NewProjectSVGComponent from "@/public/assets/dashboard-svg/NewProject";
import AllProjectSVGComponent from "@/public/assets/dashboard-svg/AllProjects";

import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { useEmailUnreadCountQuery } from "@/lib/api/emailApi";
import { useGetOutlookIntegrationStatusQuery } from "@/lib/api/integrationApi";
import { setIsConnected } from "@/lib/slice/integrationRedirectSlice";
import { RootState } from "@/lib/store";

const CollapsedSidebar = ({
  onToggle,
  showToggle = false,
  onOpenCreateProject,
  projects,
  isLoading,
  isError,
  pathname,
  className = "",
}: {
  onToggle?: () => void;
  showToggle?: boolean;
  onOpenCreateProject: () => void;
  projects: any[];
  isLoading: boolean;
  isError: boolean;
  pathname: string;
  className?: string;
}) => {
  const { isOwner } = useRole();
  const dispatch = useDispatch();
  const isConnected = useSelector(
    (state: RootState) => state.integrationRedirect.isConnected,
  );
  const { data: statusData } = useGetOutlookIntegrationStatusQuery(
    { type: "ms_outlook" },
    { skip: isConnected },
  );

  // Sync connection status with Redux
  useEffect(() => {
    if (statusData?.data?.connected !== undefined) {
      dispatch(setIsConnected(statusData.data.connected));
    }
  }, [statusData, dispatch]);

  const finalConnected = isConnected || statusData?.data?.connected;
  const { data: unreadCountData } = useEmailUnreadCountQuery(undefined, {
    skip: !finalConnected,
  });
  const totalUnreadCount = unreadCountData?.unreadCount || 0;

  return (
    <aside
      className={`w-[88px] bg-white border-r border-gray-100 flex flex-col h-screen relative transform transition-transform duration-300 ease-in-out ${className}`}
    >
      {showToggle && (
        <button
          type="button"
          aria-label="Expand sidebar"
          className="hidden xl:flex absolute top-8 -translate-y-1/2 -right-3 w-6 h-9 bg-blue-600 rounded-2xl items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors z-10"
          onClick={onToggle}
        >
          <IoChevronForwardOutline className="text-white" size={16} />
        </button>
      )}

      <div className="w-[88px] h-16 px-5 pb-2 flex items-center justify-center">
        <Link href="/">
          <Image
            src={smallLogo}
            alt="OfficeSync"
            width={56}
            height={56}
            priority
            className="cursor-pointer"
          />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
        <div className="w-[88px] px-5 pb-4">
          <div className="flex flex-col gap-3 pb-4 border-b border-gray-200">
            {isOwner && (
              <MenuItem
                IconComponent={BackOfficeIcon}
                label="Owner-Pannel"
                href="/back-office/dashboard"
                isActive={pathname.startsWith("/back-office")}
                isCollapsed={true}
              />
            )}
            <MenuItem
              IconComponent={GraphAssignSVGComponent}
              label="Assigned to me"
              href="/assigned"
              isActive={pathname === "/assigned"}
              isCollapsed={true}
            />
            <MenuItem
              IconComponent={InboxSVGComponent}
              label="Inbox"
              href="/inbox"
              isActive={pathname === "/inbox"}
              isCollapsed={true}
              badgeCount={finalConnected ? totalUnreadCount : undefined}
            />
            <MenuItem
              IconComponent={IoSendOutline}
              label="Sent Items"
              href="/sentitems"
              isActive={pathname === "/sentitems"}
              isCollapsed={true}
            />
            <MenuItem
              IconComponent={CalenderSVGComponent}
              label="Calendar"
              href="/calendar"
              isActive={pathname === "/calendar"}
              isCollapsed={true}
            />
          </div>
        </div>

        <div className="w-[88px] px-5 pb-4">
          <div className="flex flex-col gap-3 pb-4 border-b border-gray-200">
            <MenuItem
              IconComponent={TasksSVGComponent}
              label="All Tasks"
              hasPlus
              href="/tasks/list"
              isActive={pathname === "/tasks/list"}
              isCollapsed={true}
            />
            <MenuItem
              IconComponent={TeamsSVGComponent}
              label="Teams"
              hasPlus
              href="/teams"
              isActive={pathname === "/teams"}
              isCollapsed={true}
            />
            <MenuItem
              IconComponent={MembersSVGComponent}
              label="Members"
              hasPlus
              href="/members"
              isActive={pathname === "/members"}
              isCollapsed={true}
            />
          </div>
        </div>

        <div className="w-[88px] px-5 pt-0">
          <div className="flex flex-col gap-3 pb-4">
            <MenuItem
              IconComponent={NewProjectSVGComponent}
              label="New Project"
              isActive={false}
              isCollapsed={true}
              onClick={onOpenCreateProject}
            />
            <MenuItem
              IconComponent={AllProjectSVGComponent}
              label="All Projects"
              href="/projects/list"
              isActive={pathname === "/projects/list"}
              isCollapsed={true}
            />

            {isLoading ? (
              <div className="flex flex-col gap-3 pt-2 items-center">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="w-12 h-12 bg-gray-100 rounded-lg animate-pulse flex items-center justify-center"
                  >
                    <div className="w-6 h-6 bg-gray-200 rounded-full" />
                  </div>
                ))}
              </div>
            ) : isError ? null : projects.length > 0 ? (
              projects.map((project) => {
                const ProjectIcon = project.icon
                  ? getLibraryIcon(project.icon)
                  : null;
                const projectPath = `/project/${project.id}`;
                return (
                  <Link key={project.id} href={projectPath}>
                    <div
                      title={project?.name || "Undefined Project"}
                      className={`w-12 h-12 p-2 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                        pathname === projectPath
                          ? "bg-blue-600 text-white"
                          : "bg-blue-50 hover:bg-gray-100 text-gray-500"
                      }`}
                    >
                      {ProjectIcon ? (
                        React.createElement(ProjectIcon, {
                          className: "w-6 h-6",
                        })
                      ) : (
                        <div className="w-6 h-6 bg-gray-200 rounded-full" />
                      )}
                    </div>
                  </Link>
                );
              })
            ) : null}
          </div>
        </div>
      </div>

      <WorkspaceSwitcher isCollapsed={true} />
    </aside>
  );
};

export default CollapsedSidebar;
