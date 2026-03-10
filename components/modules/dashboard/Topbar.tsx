"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";

// Dashboard SVG components
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import BellSVGComponent from "@/public/assets/dashboard-svg/Bell";
import SettingsSVGComponent from "@/public/assets/dashboard-svg/Settings";

// Notification and Reminder components
import NotificationModal from "./notifications/NotificationModal";
import RemainderModal from "./reminders/RemainderModal";

// Topbar sub-components
import { IconButton } from "./topbar/IconButton";
import { TopbarSearch } from "./topbar/TopbarSearch";
import { ProfileDropdown } from "./topbar/ProfileDropdown";
import { ChatAction } from "./topbar/ChatAction";
// Types and APIs
import { useGetUnreadCountQuery } from "@/lib/api/notificationApi";
import { useChatManagerContext } from "./chat/ChatManagerContext";

const Topbar = () => {
  const pathname = usePathname();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [isCreateReminderModalOpen, setIsCreateReminderModalOpen] = useState(false);
  const { openChat } = useChatManagerContext();

  const notificationModalRef = useRef<HTMLDivElement>(null);
  const reminderModalRef = useRef<HTMLDivElement>(null);

  const { data: unreadCountData } = useGetUnreadCountQuery();
  const unreadCount = unreadCountData?.count || 0;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Don't close when the nested CreateReminderModal is open — its fixed divs
      // live outside reminderModalRef in the DOM, so every click inside it
      // would otherwise trigger this check and close the parent.
      if (isCreateReminderModalOpen) return;

      if (notificationModalRef.current && !notificationModalRef.current.contains(event.target as Node)) {
        setIsNotificationModalOpen(false);
      }
      if (reminderModalRef.current && !reminderModalRef.current.contains(event.target as Node)) {
        setIsReminderModalOpen(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsNotificationModalOpen(false);
        setIsReminderModalOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isCreateReminderModalOpen]);


  return (
    <>
      <header className="h-20 px-6 sm:pl-6 sm:pr-8 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
        <TopbarSearch />

        <div className="flex items-center gap-1 relative">
          <div className="relative" ref={reminderModalRef}>
            <IconButton
              IconComponent={ClockSVGComponent}
              onClick={() => setIsReminderModalOpen(!isReminderModalOpen)}
              isActive={pathname === "/reminders" || isReminderModalOpen}
            />
            <RemainderModal
              isOpen={isReminderModalOpen}
              onClose={() => setIsReminderModalOpen(false)}
              onCreateModalChange={(open) => setIsCreateReminderModalOpen(open)}
            />
          </div>

          <div className="relative" ref={notificationModalRef}>
            <IconButton
              IconComponent={BellSVGComponent}
              onClick={() => setIsNotificationModalOpen(!isNotificationModalOpen)}
              isActive={pathname === "/notifications" || isNotificationModalOpen}
              badgeCount={unreadCount}
            />
            <NotificationModal
              isOpen={isNotificationModalOpen}
              onClose={() => setIsNotificationModalOpen(false)}
            />
          </div>

          <ChatAction onOpenChat={openChat} />

          <IconButton
            IconComponent={SettingsSVGComponent}
            href="/settings/profile"
            isActive={pathname.startsWith("/settings")}
          />

          <ProfileDropdown />
        </div>
      </header>
    </>
  );
};

export default Topbar;
