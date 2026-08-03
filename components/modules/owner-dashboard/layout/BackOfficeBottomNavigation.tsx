"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RxAvatar } from "react-icons/rx";
import {
  IoPeopleOutline,
  IoGridOutline,
  IoCardOutline,
  IoPulseOutline,
} from "react-icons/io5";
import { useAppSelector } from "@/lib/hook";
import { useBackofficeLogoutMutation } from "@/lib/api/backofficeApi";
import { clearBackofficeSession } from "@/helpers/backofficeSessionHelper";

// Mobile counterpart to BackOfficeTopbar.tsx. Mirrors OwnerBottomNavigation.tsx's
// layout/markup, but the customer version's profile dropup reads `state.user.user`
// and signs out via the customer `clearSession()` (localStorage.clear() +
// redirect to /login) — both wrong for a staff session (see ADR-001). This
// component is the back-office-bound replacement so mobile sign-out only ever
// clears the back-office session.
interface NavLink {
  href: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  match: (pathname: string) => boolean;
}

// Plans is deliberately absent here while it is present in the sidebar: the two
// long labels below plus Users and the profile button already overflow a 360px
// viewport, and Plans is the one entry still backed by fixtures rather than the
// live billing API — so it is the cheapest to reach via the sidebar instead.
const NAV_LINKS: NavLink[] = [
  {
    href: "/backOffice/dashboard",
    label: "Dashboard",
    Icon: IoGridOutline,
    match: (p) => p === "/backOffice/dashboard",
  },
  {
    href: "/backOffice/subscriptions",
    label: "Subscriptions",
    Icon: IoCardOutline,
    match: (p) => p === "/backOffice/subscriptions",
  },
  {
    href: "/backOffice/billingEvents",
    label: "Billing Events",
    Icon: IoPulseOutline,
    match: (p) => p === "/backOffice/billingEvents",
  },
  {
    href: "/backOffice/users",
    label: "Users",
    Icon: IoPeopleOutline,
    match: (p) => p === "/backOffice/users",
  },
];

const BackOfficeBottomNavigation = () => {
  const [isProfileDropupOpen, setIsProfileDropupOpen] = useState(false);
  const dropupRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const staff = useAppSelector((state) => state.backofficeUser.staff);
  const [backofficeLogout, { isLoading: isSigningOut }] =
    useBackofficeLogoutMutation();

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

  const handleSignOut = async () => {
    if (isSigningOut) return;
    try {
      // Success is 204 No Content — nothing to read from the response.
      await backofficeLogout().unwrap();
    } catch (error) {
      // A failed logout call (network error, already-expired token, etc.) must not
      // trap the operator in the panel — clear the local session regardless.
      console.error("Back-office sign out failed:", error);
    } finally {
      clearBackofficeSession();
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
                <div className="flex flex-col items-center justify-center py-1.5 px-1.5 sm:px-3 hover:bg-gray-50 rounded-lg transition-colors min-w-[50px]">
                  <Icon
                    className={`text-[22px] ${active ? "text-blue-600" : "text-gray-600"}`}
                  />
                  <span
                    className={`text-[10px] mt-0.5 whitespace-nowrap ${active ? "text-blue-600 font-medium" : "text-gray-600"}`}
                  >
                    {label}
                  </span>
                </div>
              </Link>
            );
          })}

          {/* Staff profile with Dropup */}
          <div className="relative" ref={dropupRef}>
            <button
              onClick={() => setIsProfileDropupOpen(!isProfileDropupOpen)}
              className="flex flex-col items-center justify-center py-1.5 px-1.5 sm:px-3 hover:bg-gray-50 rounded-lg transition-colors min-w-[50px]"
              aria-label="Profile menu"
            >
              <RxAvatar className="text-[22px] text-gray-600" />
              <span className="text-[10px] mt-0.5 whitespace-nowrap text-gray-600">
                Profile
              </span>
            </button>

            {isProfileDropupOpen && (
              <div className="absolute bottom-14 right-0 w-48 bg-white border border-gray-200 rounded-lg shadow-lg animate-slideUp">
                {staff && (
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {staff.fullName}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {staff.role.replace(/_/g, " ")}
                    </p>
                  </div>
                )}
                <div
                  className={`px-4 py-3 transition-colors rounded-b-lg ${
                    isSigningOut
                      ? "bg-gray-50 cursor-not-allowed"
                      : "hover:bg-gray-50 cursor-pointer"
                  }`}
                  onClick={() => !isSigningOut && handleSignOut()}
                >
                  <span
                    className={`text-sm font-medium ${isSigningOut ? "text-gray-400" : "text-red-600"}`}
                  >
                    {isSigningOut ? "Signing out..." : "Sign out"}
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

export default BackOfficeBottomNavigation;
