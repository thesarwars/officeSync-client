"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { mockNotifications, formatTimeAgo } from "@/data/notificationData";

interface NotificationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const NotificationModal: React.FC<NotificationModalProps> = ({
    isOpen,
    onClose,
}) => {
    if (!isOpen) return null;

    // Get only the 5 most recent notifications
    const recentNotifications = mockNotifications.slice(0, 5);

    return (
        <>
            {/* Overlay */}
            <div

                onClick={onClose}
            />

            {/* Modal */}
            <div className="absolute right-0 top-16 w-[calc(100vw-2rem)] sm:w-[500px] bg-white border border-gray-200 rounded-lg shadow-xl z-50 max-h-[70vh] sm:max-h-[600px] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Close"
                    >
                        <X size={20} className="text-gray-600" />
                    </button>
                </div>

                {/* Notification List */}
                <div className="max-h-[400px] overflow-y-auto">
                    {recentNotifications.map((notification) => (
                        <div
                            key={notification.id}
                            className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                            <div className="flex items-start gap-3">
                                {/* Avatar */}
                                <div className="shrink-0">
                                    <Image
                                        src={notification.image}
                                        alt="Avatar"
                                        width={40}
                                        height={40}
                                        className="w-10 h-10 rounded-full"
                                    />
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 mb-0.5">
                                        {notification.taskName}
                                    </p>
                                    <p className="text-xs text-gray-600 mb-1">
                                        {notification.summary}
                                    </p>
                                </div>

                                {/* Time */}
                                <span className="text-xs text-gray-500 shrink-0">
                                    {formatTimeAgo(notification.createdAt)}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200">
                    <Link href="/notifications" onClick={onClose}>
                        <button className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium">
                            View All
                        </button>
                    </Link>
                </div>
            </div>
        </>
    );
};

export default NotificationModal;
