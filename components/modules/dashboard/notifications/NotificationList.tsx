"use client";

import React, { memo } from "react";
import Image from "next/image";
import moment from "moment";
import CircularCheckbox from "@/components/ui/CircularCheckbox";
import { useMarkNotificationAsReadMutation } from "@/lib/api/notificationApi";
import { toast } from "sonner";
import { INotification } from "@/types/notificationTypes";
import { useRouter } from "next/navigation";
import { useIsMobile } from "@/hooks/use-mobile";
import { useChatManagerContext } from "@/components/modules/dashboard/chat/ChatManagerContext";

interface NotificationListProps {
    notifications: INotification[];
    isLoading?: boolean;
    isError?: boolean;
    hasMore?: boolean;
    hideFooter?: boolean;
    onUpdateNotification?: (notification: INotification) => void;
    onClose?: () => void;
}

const NotificationList = memo(({
    notifications,
    isLoading,
    isError,
    hasMore,
    hideFooter = false,
    onUpdateNotification,
    onClose,
}: NotificationListProps) => {
    const [markAsRead] = useMarkNotificationAsReadMutation();
    const [readingIds, setReadingIds] = React.useState<Set<string | number>>(new Set());
    const router = useRouter();
    const isMobile = useIsMobile();
    const { openChat } = useChatManagerContext();

    const handleMarkAsRead = async (notification: INotification, isRead: boolean) => {
        const { id } = notification;
        if (isRead || readingIds.has(id)) return;

        setReadingIds(prev => new Set(prev).add(id));
        try {
            await markAsRead(id).unwrap();
            
            // Immediate update for the UI
            if (onUpdateNotification) {
                onUpdateNotification({
                    ...notification,
                    readAt: new Date().toISOString()
                });
            }
        } catch {
            toast.error("Failed to mark notification as read");
        } finally {
            setReadingIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(id);
                return newSet;
            });
        }
    };

    const handleNotificationClick = async (notification: INotification) => {
        // Mark as read if unread
        if (!notification?.readAt) {
            handleMarkAsRead(notification, false);
        }

        // Navigate based on payload
        const { projectId, taskId, chatId } = notification?.payload;
        
        if (notification?.type === "chat_message") {
            const id = chatId;
            if (id) {
                if (isMobile) {
                    router.push(`/chat/${id}`);
                    onClose?.();
                } else {
                    openChat(id);
                    onClose?.();
                }
            }
            return;
        }

        if (taskId) {
            router.push(`/task/${taskId}`);
            onClose?.();
        } else if (projectId) {
            router.push(`/project/${projectId}`);
            onClose?.();
        }
    };

    const calculateTimeAgo = (isoString: string) => {
        return moment(isoString).fromNow();
    };

    if (isLoading && notifications.length === 0) {
        return (
            <div className="space-y-4 p-4">
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-start gap-3 animate-pulse">
                        <div className="w-5 h-5 rounded-full bg-gray-100 mt-2" />
                        <div className="w-10 h-10 rounded-full bg-gray-100" />
                        <div className="flex-1 space-y-2 py-1">
                            <div className="h-4 bg-gray-100 rounded w-3/4" />
                            <div className="h-3 bg-gray-100 rounded w-1/4" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="text-center py-12">
                <p className="text-red-500 text-sm">Failed to load notifications</p>
                <button 
                    onClick={() => window.location.reload()}
                    className="mt-2 text-blue-600 text-sm font-medium hover:underline"
                >
                    Try again
                </button>
            </div>
        );
    }

    if (notifications?.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 text-sm">No notifications found</p>
            </div>
        );
    }

    return (
        <div className="space-y-0">
            {notifications?.map((notification) => (
                <div
                    key={notification?.id}
                    className="flex items-start gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                    {/* Mark as Read Toggle */}
                    <div className="pt-2">
                        <CircularCheckbox 
                            checked={!!notification?.readAt}
                            isLoading={readingIds.has(notification?.id)}
                            onChange={() => handleMarkAsRead(notification, !!notification?.readAt)}
                        />
                    </div>

                    <div 
                        className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer"
                        onClick={() => handleNotificationClick(notification)}
                    >
                        {/* Avatar */}
                        <div className="shrink-0">
                            {notification?.payload?.actor?.avatarUrl || notification?.payload?.updatedBy?.avatarUrl || notification?.payload?.assignedBy?.avatarUrl ? (
                                <Image
                                    src={notification?.payload?.actor?.avatarUrl || notification?.payload?.updatedBy?.avatarUrl || notification?.payload?.assignedBy?.avatarUrl || ""}
                                    alt="Avatar"
                                    width={40}
                                    height={40}
                                    className="w-10 h-10 rounded-full object-cover border border-gray-100"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm">
                                    {(notification?.payload?.actor?.displayName || notification?.payload?.updatedBy?.displayName || notification?.payload?.assignedBy?.displayName || "S").charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className={`text-sm leading-relaxed ${notification?.readAt ? 'text-gray-500' : 'text-gray-900 font-semibold'}`}>
                                {notification?.type === "chat_message" ? (
                                    <>
                                        <span className="font-bold">{notification.payload.senderName}:</span> {notification.payload.preview}
                                    </>
                                ) : (
                                    notification?.payload?.message
                                )}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                {calculateTimeAgo(notification?.createdAt)}
                            </p>
                        </div>
                    </div>
                </div>
            ))}

            {/* End of list message using hasMore */}
            {!hideFooter && !hasMore && notifications?.length > 0 && (
                <div className="py-8 text-center border-t border-gray-50 bg-gray-50/30">
                    <p className="text-sm text-gray-500 font-medium">✨ You&apos;ve reached the end of your notifications</p>
                </div>
            )}
        </div>
    );
});

NotificationList.displayName = "NotificationList";

export default NotificationList;
