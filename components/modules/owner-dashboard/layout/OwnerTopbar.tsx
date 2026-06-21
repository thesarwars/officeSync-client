"use client";

import React from "react";
// import Link from "next/link";
import { usePathname } from "next/navigation";
// import { ArrowLeft } from "lucide-react";
import SettingsSVGComponent from "@/public/assets/dashboard-svg/Settings";
import { IconButton } from "@/components/modules/dashboard/topbar/IconButton";
import { ProfileDropdown } from "@/components/modules/dashboard/topbar/ProfileDropdown";

const OwnerTopbar = () => {
  const pathname = usePathname();

  return (
    <header className="h-20 px-6 sm:pl-6 sm:pr-8 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
      <h1 className="text-lg font-semibold text-gray-900">Owner Pannel</h1>

      <div className="flex items-center justify-end  gap-3 relative">
        <div className="flex items-center justify-end gap-1">
          <IconButton
            IconComponent={SettingsSVGComponent}
            href="/settings/profile"
            isActive={pathname.startsWith("/settings")}
          />
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
};

export default OwnerTopbar;
