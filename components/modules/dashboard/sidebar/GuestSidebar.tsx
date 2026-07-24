"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import MenuItem from "./MenuItem";
import WorkspaceSwitcher from "./WorkspaceSwitcher";
import logo from "@/public/assets/auth/brandLogo.png";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import AllProjectSVGComponent from "@/public/assets/dashboard-svg/AllProjects";

/**
 * Guest sidebar (EPIC-02, STORY-017).
 *
 * A guest is read-only and project-scoped, so the shell shows ONLY Projects and
 * Tasks — no Inbox, Calendar, Teams, Members, Owner panel, or create actions.
 * The WorkspaceSwitcher stays so a guest who is also a full member elsewhere can
 * switch. The backend guard (STORY-015) is the real enforcement; this only hides
 * chrome a guest can't use.
 */
const GuestSidebar = () => {
  const pathname = usePathname();

  return (
    <div className="hidden lg:flex flex-col w-64 h-screen bg-white border-r border-gray-200">
      <div className="flex items-center h-16 px-5 border-b border-gray-100">
        <Link href="/projects/list">
          <Image src={logo} alt="OfficeSync" className="h-7 w-auto" priority />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <MenuItem
          IconComponent={AllProjectSVGComponent}
          label="All Projects"
          href="/projects/list"
          isActive={pathname === "/projects/list"}
        />
        <MenuItem
          IconComponent={TasksSVGComponent}
          label="All Tasks"
          href="/tasks/list"
          isActive={pathname === "/tasks/list"}
        />
      </nav>

      <WorkspaceSwitcher isCollapsed={false} />
    </div>
  );
};

export default GuestSidebar;
