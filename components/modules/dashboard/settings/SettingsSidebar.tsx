"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  Bell,
  Settings,
  CircleCheck,
  RefreshCcw,
  Flag,
  Tag,
  Tags,
  CircleDollarSign,
} from "lucide-react";
import OutlookSVGComponent from "@/public/assets/iconLibrary/Outlook";
import TeamsSVGComponent from "@/public/assets/dashboard-svg/Teams";
import MembersSVGComponent from "@/public/assets/dashboard-svg/Members";

// Uniform icon size keeps every row's icon vertically aligned with its label
const ICON_SIZE = 20;

const SettingsSidebar = () => {
  const pathname = usePathname();

  const accountLinks = [
    {
      href: "/settings/profile",
      label: "Profile",
      icon: User,
    },
    {
      href: "/settings/notification",
      label: "Notification",
      icon: Bell,
    },
  ];

  const workspaceLinks = [
    {
      href: "/settings/general",
      label: "General",
      icon: Settings,
    },
    {
      href: "/settings/teams",
      label: "Teams",
      icon: TeamsSVGComponent,
    },
    {
      href: "/settings/members",
      label: "Members",
      icon: MembersSVGComponent,
    },
    {
      href: "/settings/task-status",
      label: "Task Status",
      icon: CircleCheck,
    },
    {
      href: "/settings/project-update",
      label: "Project Update",
      icon: RefreshCcw,
    },
    {
      href: "/settings/project-status",
      label: "Project Status",
      icon: Flag,
    },
    {
      href: "/settings/project-label",
      label: "Project Label",
      icon: Tag,
    },
    {
      href: "/settings/task-label",
      label: "Task Label",
      icon: Tags,
    },
    {
      href: "/settings/integrations",
      label: "Integrations",
      icon: OutlookSVGComponent,
    },
    {
      href: "/settings/billing",
      label: "Billing & Plans",
      icon: CircleDollarSign,
    },
  ];

  return (
    <div className="w-60 h-full bg-white rounded-lg px-5 py-3 flex flex-col gap-3">
      {/* Account Section */}
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-medium text-gray-800 h-6">Account</h2>
        <div className="flex flex-col">
          {accountLinks.map((link) => {
            const isActive = pathname === link.href;
            const IconComponent = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`w-[210px] h-12 flex items-center gap-2 px-3 py-3 rounded-lg transition-colors ${isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                  }`}
              >
                <IconComponent
                  size={ICON_SIZE}
                  width={ICON_SIZE}
                  height={ICON_SIZE}
                  color={isActive ? "#2563eb" : "#6b7280"}
                  className="shrink-0"
                />
                <span className="text-sm font-normal">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Workspace Section */}
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-medium text-gray-800 h-6">Workspace</h2>
        <div className="flex flex-col">
          {workspaceLinks.map((link) => {
            const isActive = pathname === link.href;
            const IconComponent = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`w-[210px] h-12 flex items-center gap-2 px-3 py-3 rounded-lg transition-colors ${isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                  }`}
              >
                <IconComponent
                  size={ICON_SIZE}
                  width={ICON_SIZE}
                  height={ICON_SIZE}
                  color={isActive ? "#2563eb" : "#6b7280"}
                  className="shrink-0"
                />
                <span className="text-sm font-normal">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SettingsSidebar;
