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
import { TopbarChatWindows } from "./topbar/TopbarChatWindows";

// Types and APIs
import { ChatWindow as ChatWindowType } from "./chat/types";
import { useGetChatsQuery } from "@/lib/api/chatApi";
import { useGetUnreadCountQuery } from "@/lib/api/notificationApi";
import { ChatParticipant } from "@/types/chatType/chatType";

const Topbar = () => {
  const pathname = usePathname();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [chatWindows, setChatWindows] = useState<ChatWindowType[]>([]);

  const notificationModalRef = useRef<HTMLDivElement>(null);
  const reminderModalRef = useRef<HTMLDivElement>(null);

  const { data: unreadCountData } = useGetUnreadCountQuery();
  const unreadCount = unreadCountData?.count || 0;

  const { data: chatsData } = useGetChatsQuery({});
  const chats = chatsData?.chats || [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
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
  }, []);

  const openChat = (chatId: string, participant?: ChatParticipant) => {
    const existingIndex = chatWindows.findIndex((w) => w.memberId === chatId);

    if (existingIndex !== -1) {
      if (chatWindows[existingIndex].isMinimized) {
        setChatWindows((prev) =>
          prev.map((w, i) =>
            i === existingIndex ? { ...w, isMinimized: false } : w
          )
        );
      }
    } else {
      setChatWindows((prev) => [...prev, { memberId: chatId, isMinimized: false, participant }]);
    }
  };

  const minimizeChat = (memberId: string) => {
    setChatWindows((prev) =>
      prev.map((w) =>
        w.memberId === memberId ? { ...w, isMinimized: true } : w
      )
    );
  };

  const closeChat = (memberId: string) => {
    setChatWindows((prev) => prev.filter((w) => w.memberId !== memberId));
  };

  const restoreChat = (memberId: string) => {
    setChatWindows((prev) =>
      prev.map((w) =>
        w.memberId === memberId ? { ...w, isMinimized: false } : w
      )
    );
  };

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

      <TopbarChatWindows
        chatWindows={chatWindows}
        chats={chats}
        onMinimize={minimizeChat}
        onClose={closeChat}
        onRestore={restoreChat}
      />
    </>
  );
};

export default Topbar;
