"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RxAvatar } from "react-icons/rx";

// Dashboard SVG components
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import BellSVGComponent from "@/public/assets/dashboard-svg/Bell";
import ChatSVGComponent from "@/public/assets/dashboard-svg/Chat";
import SettingsSVGComponent from "@/public/assets/dashboard-svg/Settings";
import AvatarSVGComponent from "@/public/assets/dashboard-svg/Avatar";

interface BottomNavigationProps {
    onChatClick?: () => void;
}

const BottomNavigation = ({ onChatClick }: BottomNavigationProps) => {
    const [isProfileDropupOpen, setIsProfileDropupOpen] = useState(false);
    const dropupRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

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

    const handleLogout = () => {
        console.log("logout");
        router.push("/login");
    };

    return (
        <nav className="fixed bottom-4 left-4 right-4 lg:hidden z-40">
            <div className="bg-white/90 backdrop-blur-md border border-gray-200 rounded-2xl shadow-lg px-4 py-3">
                <div className="flex items-center justify-around gap-2">
                    {/* Profile with Dropup */}
                    <div className="relative" ref={dropupRef}>
                        <button
                            onClick={() => setIsProfileDropupOpen(!isProfileDropupOpen)}
                            className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
                            aria-label="Profile menu"
                        >
                            <RxAvatar className="text-[#6b7280] text-[20px]" />
                        </button>

                        {/* Dropup Menu */}
                        {isProfileDropupOpen && (
                            <div className="absolute bottom-16 left-0 w-48 bg-white border border-gray-200 rounded-lg shadow-lg animate-slideUp">
                                <Link href="/settings/profile" onClick={() => setIsProfileDropupOpen(false)}>
                                    <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 rounded-t-lg transition-colors">
                                        <span className="text-sm text-gray-700">Profile</span>
                                    </div>
                                </Link>
                                <div
                                    className="px-4 py-3 hover:bg-gray-50 cursor-pointer rounded-b-lg transition-colors"
                                    onClick={() => {
                                        handleLogout();
                                        setIsProfileDropupOpen(false);
                                    }}
                                >
                                    <span className="text-sm text-red-600">Logout</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Settings */}
                    <Link href="/settings/profile">
                        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors">
                            <SettingsSVGComponent color="#6b7280" />
                        </div>
                    </Link>

                    {/* Chat */}
                    <button
                        onClick={onChatClick}
                        className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
                        aria-label="Chat"
                    >
                        <ChatSVGComponent color="#6b7280" />
                    </button>

                    {/* Bell */}
                    <Link href="/dashboard/notifications">
                        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors">
                            <BellSVGComponent color="#6b7280" />
                        </div>
                    </Link>

                    {/* Clock */}
                    <Link href="/dashboard/clock">
                        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors">
                            <ClockSVGComponent color="#6b7280" />
                        </div>
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default BottomNavigation;
