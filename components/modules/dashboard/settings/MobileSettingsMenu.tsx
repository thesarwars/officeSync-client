"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    ChevronRight,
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

const MobileSettingsMenu = () => {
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
        <div className="flex flex-col bg-white py-4 h-screen">
            <div className="border-b border-gray-200">
                <div className="px-4 pb-2">
                    <h2 className="text-lg font-semibold text-gray-700">Settings</h2>
                </div>
            </div>
            {/* Account Section */}
            <div >
                <div className="px-4 py-3">
                    <h2 className="text-base font-medium text-gray-700">Account</h2>
                </div>
                <div>
                    {accountLinks.map((link) => {
                        const isActive = pathname === link.href;
                        const IconComponent = link.icon;

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`flex items-center justify-between px-4 py-3 transition-colors ${isActive
                                    ? "bg-blue-50 text-blue-600 border-l-4 border-blue-600"
                                    : "text-gray-700 hover:bg-gray-50"
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <IconComponent
                                        size={ICON_SIZE}
                                        width={ICON_SIZE}
                                        height={ICON_SIZE}
                                        color={isActive ? "#2563eb" : "#6b7280"}
                                        className="shrink-0"
                                    />
                                    <span className="text-sm font-normal">{link.label}</span>
                                </div>
                                <ChevronRight size={18} className="text-gray-400" />
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Workspace Section */}
            <div>
                <div className="px-4 py-3">
                    <h2 className="text-base font-medium text-gray-700">Workspace</h2>
                </div>
                <div>
                    {workspaceLinks.map((link) => {
                        const isActive = pathname === link.href;
                        const IconComponent = link.icon;

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`flex items-center justify-between px-4 py-3 transition-colors ${isActive
                                    ? "bg-blue-50 text-blue-600 border-l-4 border-blue-600"
                                    : "text-gray-700 hover:bg-gray-50"
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <IconComponent
                                        size={ICON_SIZE}
                                        width={ICON_SIZE}
                                        height={ICON_SIZE}
                                        color={isActive ? "#2563eb" : "#6b7280"}
                                        className="shrink-0"
                                    />
                                    <span className="text-sm font-normal">{link.label}</span>
                                </div>
                                <ChevronRight size={18} className="text-gray-400" />
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default MobileSettingsMenu;
