"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  IoPricetagsOutline,
  IoPeopleOutline,
  IoGridOutline,
  IoCardOutline,
  IoPulseOutline,
  IoCaretDown,
  IoCaretUp,
} from "react-icons/io5";
import { UserStatusFilter } from "../types";

interface OwnerNavProps {
  /** Called after any link is clicked — used to close the mobile drawer. */
  onNavigate?: () => void;
  /** Render an icon-only rail (collapsed sidebar). */
  collapsed?: boolean;
}

const USER_SUB_ITEMS: { label: string; status: UserStatusFilter }[] = [
  { label: "All", status: "all" },
  { label: "Free", status: "free" },
  { label: "Paid", status: "paid" },
];

const COLLAPSED_ITEMS = [
  {
    href: "/backOffice/dashboard",
    label: "Dashboard",
    Icon: IoGridOutline,
  },
  {
    href: "/backOffice/subscriptions",
    label: "Subscriptions",
    Icon: IoCardOutline,
  },
  {
    href: "/backOffice/billingEvents",
    label: "Billing Events",
    Icon: IoPulseOutline,
  },
  {
    href: "/backOffice/plans",
    label: "Plans",
    Icon: IoPricetagsOutline,
  },
  {
    href: "/backOffice/users",
    label: "Users",
    Icon: IoPeopleOutline,
  },
];

const baseItem =
  "flex items-center gap-2.5 h-11 px-3 rounded-lg transition-colors cursor-pointer text-base";

const OwnerNav = ({ onNavigate, collapsed = false }: OwnerNavProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isUsersRoute = pathname === "/backOffice/users";
  const activeStatus = (searchParams.get("status") ?? "all") as UserStatusFilter;

  const [isUsersOpen, setIsUsersOpen] = useState(true);

  // Collapsed (icon-only) rail.
  if (collapsed) {
    return (
      <nav className="flex flex-col gap-3 items-center">
        {COLLAPSED_ITEMS.map(({ href, label, Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              title={label}
              className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
              }`}
            >
              <Icon className="w-6 h-6" />
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-1.5">
      {/* Dashboard */}
      <Link
        href="/backOffice/dashboard"
        onClick={onNavigate}
        className={`${baseItem} ${
          pathname === "/backOffice/dashboard"
            ? "bg-blue-50 text-blue-600"
            : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
        }`}
      >
        <IoGridOutline className="w-5 h-5 shrink-0" />
        <span>Dashboard</span>
      </Link>

      {/* Subscriptions */}
      <Link
        href="/backOffice/subscriptions"
        onClick={onNavigate}
        className={`${baseItem} ${
          pathname === "/backOffice/subscriptions"
            ? "bg-blue-50 text-blue-600"
            : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
        }`}
      >
        <IoCardOutline className="w-5 h-5 shrink-0" />
        <span>Subscriptions</span>
      </Link>

      {/* Billing Events */}
      <Link
        href="/backOffice/billingEvents"
        onClick={onNavigate}
        className={`${baseItem} ${
          pathname === "/backOffice/billingEvents"
            ? "bg-blue-50 text-blue-600"
            : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
        }`}
      >
        <IoPulseOutline className="w-5 h-5 shrink-0" />
        <span>Billing Events</span>
      </Link>

      {/* Plans */}
      <Link
        href="/backOffice/plans"
        onClick={onNavigate}
        className={`${baseItem} ${
          pathname === "/backOffice/plans"
            ? "bg-blue-50 text-blue-600"
            : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
        }`}
      >
        <IoPricetagsOutline className="w-5 h-5 shrink-0" />
        <span>Plans</span>
      </Link>

      {/* Users (collapsible group) */}
      <div>
        <button
          type="button"
          onClick={() => setIsUsersOpen((prev) => !prev)}
          className={`${baseItem} w-full justify-between ${
            isUsersRoute
              ? "text-blue-600"
              : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <IoPeopleOutline className="w-5 h-5 shrink-0" />
            <span>Users</span>
          </span>
          {isUsersOpen ? (
            <IoCaretUp className="w-4 h-4 text-gray-400" />
          ) : (
            <IoCaretDown className="w-4 h-4 text-gray-400" />
          )}
        </button>

        {isUsersOpen && (
          <div className="mt-1 ml-4 flex flex-col gap-1 border-l border-gray-200 pl-3">
            {USER_SUB_ITEMS.map((item) => {
              const isActive = isUsersRoute && activeStatus === item.status;
              return (
                <Link
                  key={item.status}
                  href={`/backOffice/users?status=${item.status}`}
                  onClick={onNavigate}
                  className={`flex items-center h-9 px-3 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-blue-50 text-blue-600 font-medium"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
};

export default OwnerNav;
