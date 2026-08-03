"use client";

import React from "react";
import { ProfileDropdown } from "./topbar/ProfileDropdown";

/**
 * Minimal topbar for guests (EPIC-02, STORY-017).
 *
 * The member Topbar exposes search, notifications, chat and a create-reminder
 * flow — none of which a read-only, project-scoped guest may use, and its unread
 * query 403s for guests. This slim bar keeps only the profile/logout menu.
 */
export const GuestTopbar = () => {
  return (
    <div className="h-16 flex items-center justify-between px-6 bg-white border-b border-gray-200">
      <span className="text-sm font-medium text-gray-500">Guest access</span>
      <ProfileDropdown />
    </div>
  );
};

export default GuestTopbar;
