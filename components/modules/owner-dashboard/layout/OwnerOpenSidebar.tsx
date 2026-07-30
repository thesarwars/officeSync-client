"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { IoChevronBackOutline } from "react-icons/io5";
import logo from "@/public/assets/auth/brandLogo.png";
import OwnerNav from "./OwnerNav";

interface OwnerOpenSidebarProps {
  onToggle?: () => void;
  className?: string;
}

const OwnerOpenSidebar = ({
  onToggle,
  className = "",
}: OwnerOpenSidebarProps) => {
  return (
    <aside
      className={`w-[250px] bg-white border-r border-gray-100 flex flex-col h-screen relative ${className}`}
    >
      {/* Collapse toggle (xl only) */}
      <button
        type="button"
        aria-label="Collapse sidebar"
        className="hidden xl:flex absolute top-8 -translate-y-1/2 -right-3 w-6 h-10 bg-blue-600 rounded-2xl items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors z-10"
        onClick={onToggle}
      >
        <IoChevronBackOutline className="text-white" size={16} />
      </button>

      {/* Logo */}
      <div className="w-[250px] h-16 px-5 pb-2 flex items-center justify-start shrink-0">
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

      {/* Nav */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
        <p className="px-3 pt-2 pb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Owner Pannel
        </p>
        <OwnerNav />
      </div>

      {/* No "back to user panel" link: staff are not app users (ADR-001), so there is
          no customer workspace to return to and `/` would bounce them to /login. */}
    </aside>
  );
};

export default OwnerOpenSidebar;
