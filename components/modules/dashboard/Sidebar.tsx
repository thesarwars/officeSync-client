"use client";

import React, { useState } from "react";
import { IoChevronBackOutline, IoChevronForwardOutline } from "react-icons/io5";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ChevronDown from "@/public/assets/onboarding/select.png";
import logo from "@/public/assets/auth/brandLogo.png";
import smallLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import CreateProjectDrawer from "./allProjects/CreateProjectDrawer";

// Dashboard SVG components
import GraphAssignSVGComponent from "@/public/assets/dashboard-svg/GraphAssign";
import InboxSVGComponent from "@/public/assets/dashboard-svg/Inbox";
import CalenderSVGComponent from "@/public/assets/dashboard-svg/Calender";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import TeamsSVGComponent from "@/public/assets/dashboard-svg/Teams";
import MembersSVGComponent from "@/public/assets/dashboard-svg/Members";
import NewProjectSVGComponent from "@/public/assets/dashboard-svg/NewProject";
import AllProjectSVGComponent from "@/public/assets/dashboard-svg/AllProjects";

interface MenuItemProps {
  IconComponent: React.ComponentType<
    React.SVGProps<SVGSVGElement> & { color?: string }
  >;
  label: string;
  hasPlus?: boolean;
  href?: string;
  isActive: boolean;
  isCollapsed?: boolean;
  onClick?: () => void;
}

const MenuItem = ({
  IconComponent,
  label,
  hasPlus = false,
  href,
  isActive,
  isCollapsed = false,
  onClick,
}: MenuItemProps) => {
  const content = (
    <div
      className={`flex items-center ${
        isCollapsed ? "justify-center" : "justify-between"
      } h-12 px-3 cursor-pointer rounded-lg transition-colors ${
        isActive
          ? "bg-blue-50 text-blue-600"
          : "hover:bg-gray-50 hover:text-gray-700 text-gray-500"
      }`}
      onClick={onClick}
    >
      <div
        className={`flex items-center ${
          isCollapsed ? "justify-center" : "gap-2"
        }`}
      >
        <div className={isCollapsed ? "w-6 h-6" : ""}>
          <IconComponent color={isActive ? "#2563eb" : "#6b7280"} />
        </div>
        {!isCollapsed && <span className="text-base">{label}</span>}
      </div>
      {hasPlus && !isCollapsed && (
        <div className="w-6 h-6 flex items-center justify-end text-gray-500 hover:text-gray-700">
          <span className="text-lg">+</span>
        </div>
      )}
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
};

const Sidebar = () => {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);

  // Mock projects data - will be replaced with API data
  const projects = [
    { id: 1, name: "Project 01" },
    { id: 2, name: "Project 02" },
    { id: 3, name: "Project 03" },
  ];

  return (
    <aside
      className={`${
        isCollapsed ? "w-[88px]" : "w-[250px]"
      } pb-10 bg-white border-r border-gray-100 flex flex-col h-screen relative transition-all duration-300`}
    >
      {/* Toggle button at middle of right corner */}
      <button
        type="button"
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={`absolute top-8 -translate-y-1/2 -right-3 w-6  bg-blue-600 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors z-10 ${
          isCollapsed ? "h-9" : "h-10"
        }`}
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? (
          <IoChevronForwardOutline className="text-white" size={16} />
        ) : (
          <IoChevronBackOutline className="text-white" size={16} />
        )}
      </button>

      <div
        className={`${
          isCollapsed ? "w-[88px]" : "w-[250px]"
        } h-16 px-5 pb-2 flex items-center ${
          isCollapsed ? "justify-center" : ""
        }`}
      >
        {isCollapsed ? (
          <Image
            src={smallLogo}
            alt="OfficeSync"
            width={56}
            height={56}
            priority
          />
        ) : (
          <Image src={logo} alt="OfficeSync" width={145} height={52} priority />
        )}
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
        <div className={`${isCollapsed ? "w-[88px]" : "w-[250px]"} px-5 pb-4 `}>
          <div className={`flex flex-col gap-3 pb-4 border-b border-gray-200 `}>
            <MenuItem
              IconComponent={GraphAssignSVGComponent}
              label="Assigned to me"
              href="/assigned"
              isActive={pathname === "/assigned"}
              isCollapsed={isCollapsed}
            />
            <MenuItem
              IconComponent={InboxSVGComponent}
              label="Inbox"
              href="/inbox"
              isActive={pathname === "/inbox"}
              isCollapsed={isCollapsed}
            />
            <MenuItem
              IconComponent={CalenderSVGComponent}
              label="Calendar"
              href="/calendar"
              isActive={pathname === "/calendar"}
              isCollapsed={isCollapsed}
            />
          </div>
        </div>

        <div className={`${isCollapsed ? "w-[88px]" : "w-[250px]"} px-5 pb-4 `}>
          {!isCollapsed && (
            <div className="flex items-center gap-3 h-12 py-2 mb-3">
              <span className="text-gray-600 text-sm font-medium">
                Core Space
              </span>
              <Image src={ChevronDown} alt="Expand" width={14} height={14} />
            </div>
          )}
          <div className={`flex flex-col gap-3 pb-4 border-b border-gray-200`}>
            <MenuItem
              IconComponent={TasksSVGComponent}
              label="Tasks"
              hasPlus
              href="/tasks"
              isActive={pathname === "/tasks"}
              isCollapsed={isCollapsed}
            />
            <MenuItem
              IconComponent={TeamsSVGComponent}
              label="Teams"
              hasPlus
              href="/teams"
              isActive={pathname === "/teams"}
              isCollapsed={isCollapsed}
            />
            <MenuItem
              IconComponent={MembersSVGComponent}
              label="Members"
              hasPlus
              href="/members"
              isActive={pathname === "/members"}
              isCollapsed={isCollapsed}
            />
          </div>
        </div>

        <div className={`${isCollapsed ? "w-[88px]" : "w-[250px]"} px-5 pt-0`}>
          <div className={`flex flex-col gap-3 pb-4`}>
            <MenuItem
              IconComponent={NewProjectSVGComponent}
              label="New Project"
              isActive={false}
              isCollapsed={isCollapsed}
              onClick={() => setIsCreateProjectOpen(true)}
            />
            <MenuItem
              IconComponent={AllProjectSVGComponent}
              label="All Projects"
              href="/projects"
              isActive={pathname === "/projects"}
              isCollapsed={isCollapsed}
            />
            {projects.map((project, index) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <div
                  className={`${
                    isCollapsed
                      ? "w-12 h-12 p-3 bg-blue-100 rounded-lg flex items-center justify-center"
                      : "flex items-center justify-between h-12 px-3"
                  } cursor-pointer rounded-lg transition-colors ${
                    pathname === `/projects/${project.id}`
                      ? "bg-blue-50 text-blue-600"
                      : "hover:bg-gray-50 hover:text-gray-700 text-gray-500"
                  }`}
                >
                  {isCollapsed ? (
                    <span className="text-base font-medium">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  ) : (
                    <>
                      <span className="text-base">{project.name}</span>
                      <div className="w-6 h-6 flex items-center justify-end text-gray-500 hover:text-gray-700">
                        <span className="text-lg">+</span>
                      </div>
                    </>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <CreateProjectDrawer
        isOpen={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
      />
    </aside>
  );
};

export default Sidebar;
