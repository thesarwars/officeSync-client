"use client";

import React, { useState } from "react";
import { mockNotifications } from "@/data/notificationData";
import NotificationToolbar from "./NotificationToolbar";
import NotificationList from "./NotificationList";

const NotificationPageComponent = () => {
    const [activeTab, setActiveTab] = useState<"all" | "new" | "unread">("all");

    // Filter notifications based on active tab
    const filteredNotifications = mockNotifications.filter((notification) => {
        if (activeTab === "all") return true;
        if (activeTab === "new") return !notification.isRead; // "New" shows unread
        if (activeTab === "unread") return !notification.isRead;
        return true;
    });

    const handleMarkAllAsRead = () => {
        console.log("Mark all as read");
        // TODO: Implement mark all as read functionality
    };

    return (
        <div className="flex flex-col px-4 pt-6 lg:pb-0 pb-10 md:px-6 lg:pt-0">
            {/* Header Section - Responsive */}
            <div className="flex flex-row  items-center justify-between gap-3 mb-6 pt-16 md:pt-0">
                <h1 className="text-xl font-medium text-gray-950">Notifications</h1>
                {/* Mobile: Icon only button (sm and xs) */}
                <button
                    onClick={handleMarkAllAsRead}
                    className="md:hidden w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
                    aria-label="Mark all as read"
                >
                    <svg
                        className="w-5 h-5 text-gray-700"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                </button>

                {/* Desktop: Full button with text (md and above) */}
                <button
                    onClick={handleMarkAllAsRead}
                    className="hidden md:flex px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium items-center justify-center gap-2 transition-colors"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                    <span>Mark all as read</span>
                </button>
            </div>

            {/* Toolbar with tabs */}
            <NotificationToolbar activeTab={activeTab} onTabChange={setActiveTab} />

            {/* Notification List */}
            <div className="bg-white rounded-lg overflow-hidden">
                <NotificationList notifications={filteredNotifications} />
            </div>
        </div>
    );
};

export default NotificationPageComponent;
