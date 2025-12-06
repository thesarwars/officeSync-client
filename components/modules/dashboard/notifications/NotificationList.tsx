"use client";

import React from "react";
import Image from "next/image";
import { INotification } from "@/types/notificationTypes";
import { formatTimeAgo } from "@/data/notificationData";

interface NotificationListProps {
    notifications: INotification[];
}

const NotificationList: React.FC<NotificationListProps> = ({
    notifications,
}) => {
    if (notifications.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 text-sm">No notifications found</p>
            </div>
        );
    }

    return (
        <div className="space-y-0">
            {notifications.map((notification) => (
                <div
                    key={notification.id}
                    className="flex items-start gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                >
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
                        <p className="text-xs text-gray-600">
                            {notification.summary}
                        </p>
                    </div>

                    {/* Time and Unread Indicator */}
                    <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-gray-500">
                            {formatTimeAgo(notification.createdAt)}
                        </span>
                        {!notification.isRead && (
                            <div className="w-2 h-2 bg-blue-600 rounded-full" />
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default NotificationList;
