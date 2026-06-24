"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS: { href: string; label: string }[] = [
  { href: "/members", label: "Members" },
  { href: "/guests", label: "Guests" },
];

const MembersGuestsTabs = () => {
  const pathname = usePathname();

  return (
    <div className="border-b border-gray-200 px-4 lg:px-6 pt-4 lg:pt-6">
      <div className="flex items-center gap-6">
        {TABS.map((tab) => {
          const isActive =
            pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`relative pb-3 text-sm font-medium transition-colors ${
                isActive
                  ? "text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
              {isActive && (
                <span className="absolute -bottom-px left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default MembersGuestsTabs;
