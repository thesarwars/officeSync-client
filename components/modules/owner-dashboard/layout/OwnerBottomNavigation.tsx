"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { RxAvatar } from "react-icons/rx";
import {
  IoPricetagsOutline,
  IoPeopleOutline,
  IoGridOutline,
} from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { removeUser } from "@/lib/slice/userSlice";
import { resetIntegration } from "@/lib/slice/integrationRedirectSlice";
import { RootState } from "@/lib/store";
import { clearSession } from "@/helpers/sessionHelper";

interface NavLink {
  href: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  match: (pathname: string) => boolean;
}

const NAV_LINKS: NavLink[] = [
  {
    href: "/back-office/dashboard",
    label: "Dashboard",
    Icon: IoGridOutline,
    match: (p) => p === "/back-office/dashboard",
  },
  {
    href: "/back-office/plans",
    label: "Plans",
    Icon: IoPricetagsOutline,
    match: (p) => p === "/back-office/plans",
  },
  {
    href: "/back-office/users",
    label: "Users",
    Icon: IoPeopleOutline,
    match: (p) => p === "/back-office/users",
  },
];

const OwnerBottomNavigation = () => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isProfileDropupOpen, setIsProfileDropupOpen] = useState(false);
  const dropupRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.user);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropupRef.current &&
        !dropupRef.current.contains(event.target as Node)
      ) {
        setIsProfileDropupOpen(false);
      }
    };
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsProfileDropupOpen(false);
    };
    if (isProfileDropupOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscapeKey);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [isProfileDropupOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    try {
      setIsLoggingOut(true);
      await clearSession();
      dispatch(removeUser());
      dispatch(resetIntegration());
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 lg:hidden z-40 border-t border-gray-200 bg-white">
      <div className="sm:px-2 px-1 py-1.5 safe-area-inset-bottom">
        <div className="flex items-center justify-around">
          {NAV_LINKS.map(({ href, label, Icon, match }) => {
            const active = match(pathname);
            return (
              <Link key={href} href={href}>
                <div className="flex flex-col items-center justify-center py-1.5 px-3 hover:bg-gray-50 rounded-lg transition-colors min-w-[50px]">
                  <Icon
                    className={`text-[22px] ${active ? "text-blue-600" : "text-gray-600"}`}
                  />
                  <span
                    className={`text-[10px] mt-0.5 ${active ? "text-blue-600 font-medium" : "text-gray-600"}`}
                  >
                    {label}
                  </span>
                </div>
              </Link>
            );
          })}

          {/* Profile with Dropup */}
          <div className="relative" ref={dropupRef}>
            <button
              onClick={() => setIsProfileDropupOpen(!isProfileDropupOpen)}
              className="flex flex-col items-center justify-center py-1.5 px-3 hover:bg-gray-50 rounded-lg transition-colors min-w-[50px]"
              aria-label="Profile menu"
            >
              {user?.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt="Profile"
                  width={22}
                  height={22}
                  className="w-[22px] h-[22px] rounded-full object-cover"
                />
              ) : (
                <RxAvatar className="text-[22px] text-gray-600" />
              )}
              <span className="text-[10px] mt-0.5 text-gray-600">Profile</span>
            </button>

            {isProfileDropupOpen && (
              <div className="absolute bottom-14 right-0 w-48 bg-white border border-gray-200 rounded-lg shadow-lg animate-slideUp">
                <Link
                  href="/settings/profile"
                  onClick={() => setIsProfileDropupOpen(false)}
                >
                  <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 rounded-t-lg transition-colors">
                    <span className="text-sm text-gray-700">My Profile</span>
                  </div>
                </Link>
                <div
                  className={`px-4 py-3 transition-colors rounded-b-lg ${
                    isLoggingOut
                      ? "bg-gray-50 cursor-not-allowed"
                      : "hover:bg-gray-50 cursor-pointer"
                  }`}
                  onClick={() => !isLoggingOut && handleLogout()}
                >
                  <span
                    className={`text-sm font-medium ${isLoggingOut ? "text-gray-400" : "text-red-600"}`}
                  >
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default OwnerBottomNavigation;
