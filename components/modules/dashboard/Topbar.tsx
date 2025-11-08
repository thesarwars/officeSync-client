"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Dashboard SVG components
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import BellSVGComponent from "@/public/assets/dashboard-svg/Bell";
import ChatSVGComponent from "@/public/assets/dashboard-svg/Chat";
import SettingsSVGComponent from "@/public/assets/dashboard-svg/Settings";
import AvatarSVGComponent from "@/public/assets/dashboard-svg/Avatar";
import { Search } from "lucide-react";

interface IconButtonProps {
  IconComponent?: React.ComponentType<React.SVGProps<SVGSVGElement> & { color?: string }>;
  isProfile?: boolean;
  imageSrc?: string;
  href?: string;
  onClick?: () => void;
}

const IconButton = ({
  IconComponent,
  isProfile = false,
  imageSrc,
  href,
  onClick,
}: IconButtonProps) => {
  const content = (
    <div
      className={`
      w-12 h-12 flex items-center justify-center rounded-full cursor-pointer
      transition-colors
      ${
        isProfile
          ? "bg-gray-50 border-2 border-white"
          : "bg-white border border-gray-200 hover:bg-gray-50"
      }
    `}
      onClick={onClick}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt="Profile"
          width={32}
          height={32}
          className="w-8 h-8 rounded-full"
        />
      ) : IconComponent ? (
        <IconComponent color="#6b7280" />
      ) : null}
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
};

const Topbar = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscapeKey);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isDropdownOpen]);

  const handleLogout = () => {
    console.log("logout");
    router.push("/login");
  };

  return (
    <header className="h-20 px-6 sm:pl-6 sm:pr-8 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
      <div className="w-80 h-12 flex items-center gap-2 px-3.5 bg-white border border-gray-200 rounded-lg">
        <Search size={20} className="text-gray-500" />
        <input
          type="text"
          placeholder="Search here...."
          className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-500 bg-transparent"
        />
      </div>

      <div className="flex items-center gap-1 relative">
        <IconButton IconComponent={ClockSVGComponent} href="/dashboard/clock" />
        <IconButton IconComponent={BellSVGComponent} href="/dashboard/notifications" />
        <IconButton IconComponent={ChatSVGComponent} href="/dashboard/chat" />
        <IconButton IconComponent={SettingsSVGComponent} href="/settings/profile" />

        <div className="relative" ref={dropdownRef}>
          <IconButton
            isProfile
            IconComponent={AvatarSVGComponent}
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          />

          {isDropdownOpen && (
            <div className="absolute right-0 top-14 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              <Link href="/settings/profile">
                <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100">
                  Profile
                </div>
              </Link>
              <div
                className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-red-600"
                onClick={handleLogout}
              >
                Logout
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
