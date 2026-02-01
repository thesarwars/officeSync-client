"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Dashboard SVG components
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import BellSVGComponent from "@/public/assets/dashboard-svg/Bell";
import ChatSVGComponent from "@/public/assets/dashboard-svg/Chat";
import SettingsSVGComponent from "@/public/assets/dashboard-svg/Settings";

import { Search } from "lucide-react";
import { useSelector } from "react-redux";

import { RootState } from "@/lib/store";
import { RxAvatar } from "react-icons/rx";
import { clearSession } from "@/helpers/sessionHelper";
import useDebounce from "@/hooks/useDebounce";
import GlobalSearchResult from "./GlobalSearchResult";

// Notification and Reminder components
import NotificationModal from "./notifications/NotificationModal";
import RemainderModal from "./reminders/RemainderModal";

// Chat components
import { ChatDropdown } from "./chat/ChatDropdown";
import { ChatWindow } from "./chat/ChatWindow";
import { MinimizedChat } from "./chat/MinimizedChat";
import { demoUsers, demoChats, CURRENT_USER_ID, getOtherUserId, getUserById } from "./chat/demoData";
import { ChatWindow as ChatWindowType } from "./chat/types";
import { useGetUnreadCountQuery } from "@/lib/api/notificationApi";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  color?: string;
  size?: number;
}

interface IconButtonProps {
  IconComponent?: React.ComponentType<IconProps>;
  isProfile?: boolean;
  imageSrc?: string;
  href?: string;
  onClick?: () => void;
  isActive?: boolean;
  badgeCount?: number;
}

const IconButton = ({
  IconComponent,
  isProfile = false,
  imageSrc,
  href,
  onClick,
  isActive = false,
  badgeCount = 0,
}: IconButtonProps) => {
  const content = (
    <div
      className={`
      w-12 h-12 flex items-center justify-center rounded-full cursor-pointer
      transition-colors relative
      ${isProfile
          ? "bg-gray-50 border-2 border-white"
          : isActive
            ? "bg-blue-600 hover:bg-blue-700"
            : "bg-white border border-gray-200 hover:bg-gray-50"
        }
    `}
      onClick={onClick}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt="Profile"
          width={isProfile ? 40 : 32}
          height={isProfile ? 40 : 32}
          className={`${isProfile ? "w-10 h-10" : "w-8 h-8"} rounded-full object-cover`}
        />
      ) : IconComponent ? (
        <IconComponent
          color={isActive ? "#ffffff" : "#6b7280"}
          size={isProfile ? 24 : 20}
          width={isProfile ? 24 : 20}
          height={isProfile ? 24 : 20}
        />
      ) : null}
      
      {badgeCount > 0 && (
        <div className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold border-2 border-white">
          {badgeCount > 99 ? '99+' : badgeCount}
        </div>
      )}
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
};

const Topbar = () => {
  const { data: unreadCountData } = useGetUnreadCountQuery();
  const unreadCount = unreadCountData?.count || 0;

  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isChatDropdownOpen, setIsChatDropdownOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [chatWindows, setChatWindows] = useState<ChatWindowType[]>([]);

  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const chatDropdownRef = useRef<HTMLDivElement>(null);
  const notificationModalRef = useRef<HTMLDivElement>(null);
  const reminderModalRef = useRef<HTMLDivElement>(null);
  const searchBarRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 600);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const pathname = usePathname();
 
  const user = useSelector((state: RootState) => state.user.user);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
      if (chatDropdownRef.current && !chatDropdownRef.current.contains(event.target as Node)) {
        setIsChatDropdownOpen(false);
      }
      if (notificationModalRef.current && !notificationModalRef.current.contains(event.target as Node)) {
        setIsNotificationModalOpen(false);
      }
      if (reminderModalRef.current && !reminderModalRef.current.contains(event.target as Node)) {
        setIsReminderModalOpen(false);
      }
      if (searchBarRef.current && !searchBarRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileDropdownOpen(false);
        setIsChatDropdownOpen(false);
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

  const handleLogout = async () => {
    try {
      // Then clear session (cookies, localStorage, sessionStorage) and redirect
      await clearSession();
  
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const openChat = (userId: number) => {
    // Close the dropdown
    setIsChatDropdownOpen(false);

    // Convert userId to string for backward compatibility with ChatWindow component
    const userIdStr = userId.toString();

    // Check if chat window already exists
    const existingIndex = chatWindows.findIndex((w) => w.memberId === userIdStr);

    if (existingIndex !== -1) {
      // If minimized, restore it
      if (chatWindows[existingIndex].isMinimized) {
        setChatWindows((prev) =>
          prev.map((w, i) =>
            i === existingIndex ? { ...w, isMinimized: false } : w
          )
        );
      }
    } else {
      // Open new chat window
      setChatWindows((prev) => [...prev, { memberId: userIdStr, isMinimized: false }]);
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
        <div 
          ref={searchBarRef}
          className="w-80 relative"
        >
          <div className="h-12 flex items-center gap-2 px-3.5 bg-white border border-gray-200 rounded-lg">
            <Search size={20} className="text-gray-500" />
            <input
              type="text"
              placeholder="Search here...."
              className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-500 bg-transparent"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
            />
          </div>

          {showSearchResults && debouncedSearch && (
            <div className="absolute top-full left-0 right-0 mt-1 z-50">
              <GlobalSearchResult 
                query={debouncedSearch} 
                onClose={() => setShowSearchResults(false)} 
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 relative">
          {/* Clock Icon with Reminder Modal */}
          <div className="relative" ref={reminderModalRef}>
            <IconButton
              IconComponent={ClockSVGComponent}
              onClick={() => setIsReminderModalOpen(!isReminderModalOpen)}
              isActive={pathname === "/reminders"}
            />
            <RemainderModal
              isOpen={isReminderModalOpen}
              onClose={() => setIsReminderModalOpen(false)}
            />
          </div>

          {/* Bell Icon with Notification Modal */}
          <div className="relative" ref={notificationModalRef}>
            <IconButton
              IconComponent={BellSVGComponent}
              onClick={() => setIsNotificationModalOpen(!isNotificationModalOpen)}
              isActive={pathname === "/notifications"}
              badgeCount={unreadCount}
            />
            <NotificationModal
              isOpen={isNotificationModalOpen}
              onClose={() => setIsNotificationModalOpen(false)}
            />
          </div>

          {/* Chat Icon with Dropdown */}
          <div className="hidden lg:block relative" ref={chatDropdownRef}>
            <IconButton
              IconComponent={ChatSVGComponent}
              onClick={() => setIsChatDropdownOpen(!isChatDropdownOpen)}
            />
            {isChatDropdownOpen && (
              <ChatDropdown
                chats={demoChats}
                users={demoUsers}
                onChatSelect={openChat}
                onMemberSelect={openChat}
              />
            )}
          </div>

          <IconButton
            IconComponent={SettingsSVGComponent}
            href="/settings/profile"
            isActive={pathname.startsWith("/settings")}
          />

          {/* Profile Dropdown */}
          <div className="relative" ref={profileDropdownRef}>
            <IconButton
              isProfile
              imageSrc={user?.avatarUrl || undefined}
              IconComponent={RxAvatar}
              onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
            />

            {isProfileDropdownOpen && (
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

      {/* Active Chat Windows */}
      {chatWindows
        .filter((w) => !w.isMinimized)
        .map((chatWindow, index) => {
          const userId = parseInt(chatWindow.memberId);
          const user = getUserById(userId);

          // Find chat with this user
          const chat = demoChats.find(c =>
            getOtherUserId(c, CURRENT_USER_ID) === userId
          );

          if (!user) return null;

          // Convert to old format for backward compatibility
          const member = {
            id: user.id.toString(),
            name: user.name,
            avatar: user.avatar,
            isActive: user.isActive,
          };

          const messages = chat?.messages?.map(msg => ({
            id: `${msg.chatId}-${msg.senderId}-${msg.createdAt?.getTime()}`,
            senderId: msg.senderId.toString(),
            text: msg.text,
            timestamp: msg.createdAt || new Date(),
          })) || [];

          return (
            <ChatWindow
              key={chatWindow.memberId}
              member={member}
              messages={messages}
              onMinimize={() => minimizeChat(chatWindow.memberId)}
              onClose={() => closeChat(chatWindow.memberId)}
              position={index}
            />
          );
        })}

      {/* Minimized Chats */}
      {chatWindows
        .filter((w) => w.isMinimized)
        .map((chatWindow, index) => {
          const userId = parseInt(chatWindow.memberId);
          const user = getUserById(userId);
          if (!user) return null;

          // Convert to old format for backward compatibility
          const member = {
            id: user.id.toString(),
            name: user.name,
            avatar: user.avatar,
            isActive: user.isActive,
          };

          return (
            <MinimizedChat
              key={chatWindow.memberId}
              member={member}
              onClick={() => restoreChat(chatWindow.memberId)}
              position={index}
            />
          );
        })}
    </>
  );
};

export default Topbar;
