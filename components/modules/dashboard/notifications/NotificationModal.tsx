"use client";

import React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useGetNotificationsQuery } from "@/lib/api/notificationApi";
import NotificationList from "./NotificationList";

interface NotificationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const NotificationModal= ({
    isOpen,
    onClose,
}:NotificationModalProps) => {
    const { data, isLoading, isError } = useGetNotificationsQuery(
        { limit: 10, page: 1 }
    );

    if (!isOpen) return null;

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 z-40"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="absolute right-0 top-16 w-[calc(100vw-2rem)] sm:w-[500px] bg-white border border-gray-200 rounded-lg shadow-xl z-50 max-h-[70vh] sm:max-h-[600px] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Notifications</h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Close"
                    >
                        <X size={20} className="text-gray-600" />
                    </button>
                </div>

                {/* Notification List Content */}
                <div className="flex-1 overflow-y-auto min-h-[100px]">
                    <NotificationList 
                        notifications={data?.items?.slice(0, 5) || []} 
                        isLoading={isLoading}
                        isError={isError}
                        hasMore={false}
                        hideFooter={true}
                        onClose={onClose}
                    />
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 bg-gray-50/50">
                    <Link href="/notifications" onClick={onClose} className="block">
                        <button className="w-full py-2 text-center text-sm text-blue-600 hover:text-blue-700 font-semibold transition-colors">
                            View All Notifications
                        </button>
                    </Link>
                </div>
            </div>
        </>
    );
};

export default NotificationModal;
