/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  IoChevronBackOutline,
  IoSendOutline,
  IoCaretDown,
  IoCaretUp,
} from "react-icons/io5";
import { useRole } from "@/hooks/useRole";
import BackOfficeIcon from "./BackOfficeIcon";
import Image from "next/image";
import Link from "next/link";
import logo from "@/public/assets/auth/brandLogo.png";
import MenuItem from "./MenuItem";
import WorkspaceSwitcher from "./WorkspaceSwitcher";
import { RootState } from "@/lib/store";
import { setIsConnected } from "@/lib/slice/integrationRedirectSlice";
import { useGetOutlookIntegrationStatusQuery } from "@/lib/api/integrationApi";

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

const OpenSidebar = ({
  onToggle,
  onOpenCreateProject,
  onOpenCreateTask,
  onOpenCreateTeam,
  onOpenMemberModal,
  projects,
  isLoading,
  isError,
  pathname,
  onOpenQuickTask,
  className = "",
}: {
  onToggle: () => void;
  onOpenCreateProject: () => void;
  onOpenCreateTask: () => void;
  onOpenCreateTeam: () => void;
  onOpenMemberModal: () => void;
  projects: any[];
  isLoading: boolean;
  isError: boolean;
  pathname: string;
  onOpenQuickTask?: (projectId: string) => void;
  className?: string;
}) => {
  const [isCoreSpaceOpen, setIsCoreSpaceOpen] = useState(true);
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

  const truncateName = (name: string, limit: number = 18) => {
    if (!name) return "Undefined Project";
    return name.length > limit ? name.substring(0, limit) + "..." : name;
  };

  return (
    <aside
      className={`w-[250px] bg-white border-r border-gray-100 flex flex-col h-screen relative transform transition-transform duration-300 ease-in-out ${className}`}
    >
      <button
        type="button"
        aria-label="Collapse sidebar"
        className="hidden xl:flex absolute top-8 -translate-y-1/2 -right-3 w-6 h-10 bg-blue-600 rounded-2xl items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors z-10"
        onClick={onToggle}
      >
        <IoChevronBackOutline className="text-white" size={16} />
      </button>

      <div className="w-[250px] h-16 px-5 pb-2 flex items-center justify-start">
        <Link href="/">
          <Image
            src={logo}
            alt="OfficeSync"
            width={145}
            height={52}
            priority
            className="cursor-pointer"
          />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
        <div className="w-[250px] px-5 pb-4">
          <div className="flex flex-col gap-3 pb-4 border-b border-gray-200">
            {isOwner && (
              <MenuItem
                IconComponent={BackOfficeIcon}
                label="Owner-Pannel"
                href="/back-office/dashboard"
                isActive={pathname.startsWith("/back-office")}
                isCollapsed={false}
              />
            )}
            <MenuItem
              IconComponent={GraphAssignSVGComponent}
              label="Assigned to me"
              href="/assigned"
              isActive={pathname === "/assigned"}
              isCollapsed={false}
            />
            <MenuItem
              IconComponent={InboxSVGComponent}
              label="Inbox"
              href="/inbox"
              isActive={pathname === "/inbox"}
              isCollapsed={false}
              badgeCount={finalConnected ? totalUnreadCount : undefined}
            />
            <MenuItem
              IconComponent={IoSendOutline}
              label="Sent Items"
              href="/sentitems"
              isActive={pathname === "/sentitems"}
              isCollapsed={false}
            />
            <MenuItem
              IconComponent={CalenderSVGComponent}
              label="Calendar"
              href="/calendar"
              isActive={pathname === "/calendar"}
              isCollapsed={false}
            />
          </div>
        </div>

        <div className="w-[250px] px-5 pb-4">
          <div
            className="flex items-center gap-3 h-12 py-2 mb-3 cursor-pointer select-none"
            onClick={() => setIsCoreSpaceOpen(!isCoreSpaceOpen)}
          >
            <span className="text-gray-600 text-sm font-medium">
              Core Space
            </span>
            {isCoreSpaceOpen ? (
              <IoCaretDown className="text-gray-400 w-5 h-5" />
            ) : (
              <IoCaretUp className="text-gray-400 w-5 h-5" />
            )}
          </div>
          {isCoreSpaceOpen && (
            <div className="flex flex-col gap-3 pb-4 border-b border-gray-200">
              <MenuItem
                IconComponent={TasksSVGComponent}
                label="All Tasks"
                hasPlus
                onPlusClick={onOpenCreateTask}
                href="/tasks/list"
                isActive={pathname === "/tasks/list"}
                isCollapsed={false}
              />
              <MenuItem
                IconComponent={TeamsSVGComponent}
                label="Teams"
                hasPlus
                onPlusClick={onOpenCreateTeam}
                href="/teams"
                isActive={pathname === "/teams"}
                isCollapsed={false}
              />
              <MenuItem
                IconComponent={MembersSVGComponent}
                label="Members"
                hasPlus
                onPlusClick={onOpenMemberModal}
                href="/members"
                isActive={pathname === "/members"}
                isCollapsed={false}
              />
            </div>
          )}
        </div>

        <div className="w-[250px] px-5 pt-0">
          <div className="flex flex-col gap-3 pb-4">
            <MenuItem
              IconComponent={NewProjectSVGComponent}
              label="New Project"
              isActive={false}
              isCollapsed={false}
              onClick={onOpenCreateProject}
            />
            <MenuItem
              IconComponent={AllProjectSVGComponent}
              label="All Projects"
              href="/projects/list"
              isActive={pathname === "/projects/list"}
              isCollapsed={false}
            />

            {isLoading ? (
              <div className="flex flex-col gap-3 pt-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 h-12 px-3 animate-pulse"
                  >
                    <div className="w-6 h-6 bg-gray-200 rounded" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="px-3 py-2 text-xs text-red-500">
                Error loading projects
              </div>
            ) : projects?.length > 0 ? (
              projects?.map((project) => {
                const ProjectIcon = project?.icon
                  ? getLibraryIcon(project?.icon)
                  : null;
                const projectPath = `/project/${project?.id}`;
                return (
                  <Link key={project?.id} href={projectPath}>
                    <div
                      className={`flex items-center gap-2 h-12 px-3 cursor-pointer rounded-lg transition-colors ${
                        pathname === projectPath
                          ? "bg-blue-50 text-blue-600"
                          : "hover:bg-gray-50 hover:text-gray-700 text-gray-500"
                      }`}
                    >
                      <div className="w-6 h-6 flex items-center justify-center">
                        {ProjectIcon ? (
                          React.createElement(ProjectIcon, {
                            className: "w-5 h-5",
                          })
                        ) : (
                          <div className="w-5 h-5 bg-gray-200 rounded" />
                        )}
                      </div>
                      <span className="text-base truncate flex-1">
                        {truncateName(project?.name || "")}
                      </span>
                      <div
                        className="w-6 h-6 flex items-center justify-end text-gray-500 hover:text-blue-600 transition-colors z-10"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onOpenQuickTask?.(project?.id);
                        }}
                      >
                        <span className="text-lg font-medium">+</span>
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : null}
          </div>
        </div>
      </div>

      <WorkspaceSwitcher isCollapsed={false} />
    </aside>
  );
};

export default OpenSidebar;
