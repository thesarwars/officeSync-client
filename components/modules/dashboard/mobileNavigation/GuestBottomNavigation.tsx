"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuFolderKanban, LuListTodo, LuUser } from "react-icons/lu";

/**
 * Guest mobile bottom navigation (EPIC-02, STORY-017).
 *
 * The guest desktop sidebar is desktop-only and the member mobile nav is hidden
 * for guests, so without this a guest on a phone would have no way to move
 * between Projects and Tasks. Projects + Tasks + Profile only — no member chrome
 * and none of the unread queries the member bottom nav fires.
 */
const items = [
  { href: "/projects/list", label: "Projects", Icon: LuFolderKanban },
  { href: "/tasks/list", label: "Tasks", Icon: LuListTodo },
  { href: "/settings/profile", label: "Profile", Icon: LuUser },
];

const GuestBottomNavigation = () => {
  const pathname = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white border-t border-gray-200 flex items-center justify-around">
      {items.map(({ href, label, Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-1 text-xs font-medium ${
              isActive ? "text-blue-600" : "text-gray-500"
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
};

export default GuestBottomNavigation;
