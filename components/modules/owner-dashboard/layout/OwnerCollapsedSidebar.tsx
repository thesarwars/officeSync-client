"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { IoChevronForwardOutline } from "react-icons/io5";
import smallLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import OwnerNav from "./OwnerNav";

interface OwnerCollapsedSidebarProps {
  onToggle?: () => void;
  showToggle?: boolean;
  className?: string;
}

const OwnerCollapsedSidebar = ({
  onToggle,
  showToggle = false,
  className = "",
}: OwnerCollapsedSidebarProps) => {
  return (
    <aside
      className={`w-[88px] bg-white border-r border-gray-100 flex flex-col h-screen relative ${className}`}
    >
      {/* Expand toggle (xl only) */}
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

      {/* Logo */}
      <div className="w-[88px] h-16 px-5 pb-2 flex items-center justify-center shrink-0">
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

      {/* Nav */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 pt-4 pb-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
        <OwnerNav collapsed />
      </div>

      {/* Return to the main app */}
      <div className="shrink-0 border-t border-gray-200 px-5 py-4 flex justify-center">
        <Link
          href="/"
          title="Back to user Pannel"
          className="w-12 h-12 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </Link>
      </div>
    </aside>
  );
};

export default OwnerCollapsedSidebar;
