"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { RxAvatar } from "react-icons/rx";

// Dashboard SVG components
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import BellSVGComponent from "@/public/assets/dashboard-svg/Bell";
import ChatSVGComponent from "@/public/assets/dashboard-svg/Chat";
import SettingsSVGComponent from "@/public/assets/dashboard-svg/Settings";


import { useDispatch, useSelector } from "react-redux";
import { removeUser } from "@/lib/slice/userSlice";
import { resetIntegration } from "@/lib/slice/integrationRedirectSlice";
import { RootState } from "@/lib/store";
import { clearSession } from "@/helpers/sessionHelper";
import { useGetUnreadCountQuery } from "@/lib/api/notificationApi";
import { useGetTotalUnreadCountQuery } from "@/lib/api/chatApi";

const BottomNavigation = () => {
     const [isLoggingOut, setIsLoggingOut] = useState(false);
    const { data: unreadCountData } = useGetUnreadCountQuery();
    const { data: chatUnreadData } = useGetTotalUnreadCountQuery();
    const unreadCount = unreadCountData?.count || 0;
    const chatUnreadCount = chatUnreadData?.totalUnreadCount || 0;
    const [isProfileDropupOpen, setIsProfileDropupOpen] = useState(false);
    const dropupRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const pathname = usePathname();
    const dispatch = useDispatch();
    const user = useSelector((state: RootState) => state.user.user);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropupRef.current && !dropupRef.current.contains(event.target as Node)) {
                setIsProfileDropupOpen(false);
            }
        };

        const handleEscapeKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsProfileDropupOpen(false);
            }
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
                    {/* Profile with Dropup */}
                    <div className="relative" ref={dropupRef}>
                        <button
                            onClick={() => setIsProfileDropupOpen(!isProfileDropupOpen)}
                            className="flex flex-col items-center justify-center py-1.5 px-3 hover:bg-gray-50 rounded-lg transition-colors min-w-[50px]"
                            aria-label="Profile menu"
                        >
                            {user?.avatarUrl ? (
                                <Image
                                    src={user?.avatarUrl}
                                    alt="Profile"
                                    width={22}
                                    height={22}
                                    className="w-[22px] h-[22px] rounded-full object-cover"
                                />
                            ) : (
                                <RxAvatar className={`text-[22px] ${pathname?.startsWith('/settings/profile') ? 'text-blue-600' : 'text-gray-600'}`} />
                            )}
                            <span className={`text-[10px] mt-0.5 ${pathname?.startsWith('/settings/profile') ? 'text-blue-600 font-medium' : 'text-gray-600'}`}>Profile</span>
                        </button>

                        {/* Dropup Menu */}
                        {isProfileDropupOpen && (
                            <div className="absolute bottom-14 md:left-12 left-24 -translate-x-1/2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg animate-slideUp">
                                <Link href="/settings/profile" onClick={() => setIsProfileDropupOpen(false)}>
                                    <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 rounded-t-lg transition-colors">
                                        <span className="text-sm text-gray-700">Profile</span>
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
                                    <span className={`text-sm font-medium ${isLoggingOut ? "text-gray-400" : "text-red-600"}`}>
                                        {isLoggingOut ? "Logging out..." : "Logout"}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Settings */}
                    <Link href="/settings">
                        <div className="flex flex-col items-center justify-center py-1.5 px-3 hover:bg-gray-50 rounded-lg transition-colors min-w-[50px]">
                            <SettingsSVGComponent color={pathname?.startsWith('/settings') && !pathname?.startsWith('/settings/profile') ? '#2563eb' : '#6b7280'} />
                            <span className={`text-[10px] mt-0.5 ${pathname?.startsWith('/settings') && !pathname?.startsWith('/settings/profile') ? 'text-blue-600 font-medium' : 'text-gray-600'}`}>Settings</span>
                        </div>
                    </Link>

                    {/* Chat - Navigate to chat page */}
                    <Link href="/chats">
                        <div className="flex flex-col items-center justify-center py-1.5 px-3 hover:bg-gray-50 rounded-lg transition-colors min-w-[50px]">
                            <div className="relative">
                                <ChatSVGComponent color={pathname?.startsWith('/chat') ? '#2563eb' : '#6b7280'} />
                                {chatUnreadCount > 0 && (
                                    <div className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-red-500 rounded-full flex items-center justify-center text-[8px] text-white font-bold border border-white">
                                        {chatUnreadCount > 99 ? '99+' : chatUnreadCount}
                                    </div>
                                )}
                            </div>
                            <span className={`text-[10px] mt-0.5 ${pathname?.startsWith('/chat') ? 'text-blue-600 font-medium' : 'text-gray-600'}`}>Chat</span>
                        </div>
                    </Link>

                    {/* Bell */}
                    <Link href="/notifications">
                        <div className="flex flex-col items-center justify-center py-1.5 px-3 hover:bg-gray-50 rounded-lg transition-colors min-w-[50px]">
                            <div className="relative">
                                <BellSVGComponent color={pathname?.startsWith('/notifications') ? '#2563eb' : '#6b7280'} />
                                {unreadCount > 0 && (
                                    <div className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-red-500 rounded-full flex items-center justify-center text-[8px] text-white font-bold border border-white">
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </div>
                                )}
                            </div>
                            <span className={`text-[10px] mt-0.5 ${pathname?.startsWith('/notifications') ? 'text-blue-600 font-medium' : 'text-gray-600'}`}>Notifications</span>
                        </div>
                    </Link>

                    {/* Clock */}
                    <Link href="/reminders">
                        <div className="flex flex-col items-center justify-center py-1.5 px-3 hover:bg-gray-50 rounded-lg transition-colors min-w-[50px]">
                            <ClockSVGComponent color={pathname?.startsWith('/reminders') ? '#2563eb' : '#6b7280'} />
                            <span className={`text-[10px] mt-0.5 ${pathname?.startsWith('/reminders') ? 'text-blue-600 font-medium' : 'text-gray-600'}`}>Remainder</span>
                        </div>
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default BottomNavigation;
