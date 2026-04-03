"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import ProfileSVGComponent from "@/public/assets/settings/Profile";
import BellSVGComponent from "@/public/assets/settings/Bell";
import TeamsSVGComponent from "@/public/assets/settings/Teams";
import MembersSVGComponent from "@/public/assets/settings/Members";
import StatusSVGComponent from "@/public/assets/settings/Status";
import LabelSVGComponent from "@/public/assets/settings/Label";
import BillingSVGComponent from "@/public/assets/settings/Billing";
import OutlookSVGComponent from "@/public/assets/iconLibrary/Outlook";

const MobileSettingsMenu = () => {
    const pathname = usePathname();

    const accountLinks = [
        {
            href: "/settings/profile",
            label: "Profile",
            icon: ProfileSVGComponent,
        },
        {
            href: "/settings/notification",
            label: "Notification",
            icon: BellSVGComponent,
        },
    ];

    const workspaceLinks = [
        {
            href: "/settings/general",
            label: "General",
            icon: ProfileSVGComponent,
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
            icon: StatusSVGComponent,
        },
        {
            href: "/settings/project-update",
            label: "Project Update",
            icon: StatusSVGComponent,
        },
        {
            href: "/settings/project-status",
            label: "Project Status",
            icon: StatusSVGComponent,
        },
        {
            href: "/settings/project-label",
            label: "Project Label",
            icon: LabelSVGComponent,
        },
        {
            href: "/settings/task-label",
            label: "Task Label",
            icon: LabelSVGComponent,
        },
        {
            href: "/settings/integrations",
            label: "Integrations",
            icon: OutlookSVGComponent,
        },
        {
            href: "/settings/billing",
            label: "Billing & Plans",
            icon: BillingSVGComponent,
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
                                    <IconComponent color={isActive ? "#2563eb" : "#6b7280"} />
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
                                    <IconComponent color={isActive ? "#2563eb" : "#6b7280"} />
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
