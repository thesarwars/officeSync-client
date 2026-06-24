"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";
import logo from "@/public/assets/auth/brandLogo.png";
import SettingsSVGComponent from "@/public/assets/dashboard-svg/Settings";

interface OwnerTopNavigationProps {
  onMenuClick: () => void;
}

const OwnerTopNavigation = ({ onMenuClick }: OwnerTopNavigationProps) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40 lg:hidden">
      <div className="h-full px-4 flex items-center justify-between">
        <button
          onClick={onMenuClick}
          className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={24} className="text-gray-700" />
        </button>

        <div className="flex items-center">
          <Image src={logo} alt="OfficeSync" width={145} height={52} priority />
        </div>

        <Link
          href="/settings/profile"
          className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Settings"
        >
          <SettingsSVGComponent color="#374151" />
        </Link>
      </div>
    </header>
  );
};

export default OwnerTopNavigation;
