"use client";

import React from "react";
import Image from "next/image";
import moment from "moment";
import CircularCheckbox from "@/components/ui/CircularCheckbox";
import { useMarkNotificationAsReadMutation } from "@/lib/api/notificationApi";
import { toast } from "sonner";
import { INotification } from "@/types/notificationTypes";
import { Loader2 } from "lucide-react";

interface NotificationListProps {
    notifications: INotification[];
    isLoading?: boolean;
    isError?: boolean;
    hasMore?: boolean;
    hideFooter?: boolean;
}

const NotificationList: React.FC<NotificationListProps> = ({
    notifications,
    isLoading,
    isError,
    hasMore,
    hideFooter = false,
}) => {
    const [markAsRead] = useMarkNotificationAsReadMutation();
    const [readingIds, setReadingIds] = React.useState<Set<string | number>>(new Set());

    const handleMarkAsRead = async (id: string | number, isRead: boolean) => {
        if (isRead || readingIds.has(id)) return;

        setReadingIds(prev => new Set(prev).add(id));
        try {
            await markAsRead(id).unwrap();
            toast.success("Notification marked as read");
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

    const calculateTimeAgo = (isoString: string) => {
        return moment(isoString).fromNow();
    };

    const formatNotificationMessage = (notification: INotification, isRead: boolean) => {
        const { type, payload } = notification;
        const {
            taskName,
            projectName,
            updatedBy,
            assignedBy,
            changes,
            message,
            body,
            status,
        } = payload;

        const userName = (updatedBy || assignedBy)?.displayName || "Someone";
        const nameClass = isRead ? "font-medium text-gray-600" : "font-semibold text-gray-900";
        const highlightClass = isRead ? "text-blue-400" : "text-blue-600 font-medium";
        const boldClass = isRead ? "font-normal text-gray-600" : "font-semibold text-gray-900";

        switch (type) {
            case "task_updated":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> updated{" "}
                        <span className={highlightClass}>
                            {changes && changes.length > 0 ? changes.join(", ") : "details"}
                        </span> in task{" "}
                        <span className={boldClass}>{taskName}</span>
                    </span>
                );
            case "task_assigned":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> assigned you to task{" "}
                        <span className={boldClass}>{taskName}</span>
                    </span>
                );
            case "task_status_changed":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> changed the status of task{" "}
                        <span className={boldClass}>{taskName}</span> to{" "}
                        <span className={`${highlightClass} italic text-xs`}>{status || "updated"}</span>
                    </span>
                );
            case "task_comment":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> commented on task{" "}
                        <span className={boldClass}>{taskName}</span>
                    </span>
                );
            case "project_assigned":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> assigned you to project{" "}
                        <span className={boldClass}>{projectName}</span>
                    </span>
                );
            case "project_lead_assigned":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> assigned you as project lead for{" "}
                        <span className={boldClass}>{projectName}</span>
                    </span>
                );
            case "project_updated":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> updated details for project{" "}
                        <span className={boldClass}>{projectName}</span>
                    </span>
                );
            case "project_status_changed":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> changed the status of project{" "}
                        <span className={boldClass}>{projectName}</span>
                    </span>
                );
            case "project_comment":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> commented on project{" "}
                        <span className={boldClass}>{projectName}</span>
                    </span>
                );
            case "mention":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> mentioned you in a{" "}
                        {taskName ? <span className={boldClass}>{`task: ${taskName}`}</span> : projectName ? <span className={boldClass}>{`project: ${projectName}`}</span> : "comment"}
                    </span>
                );
            case "reminder":
                return (
                    <span>
                        <span className={boldClass}>{message || "Reminder"}</span>
                        {body && <span className="text-xs text-gray-500"> - {body}</span>}
                    </span>
                );
            case "team_invite":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> invited you to join a team
                    </span>
                );
            case "team_member_added":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> added a new member to the team
                    </span>
                );
            case "file_uploaded":
                return (
                    <span>
                        <span className={nameClass}>{userName}</span> uploaded a file to{" "}
                        {taskName ? <span className={boldClass}>{`task: ${taskName}`}</span> : <span className={boldClass}>{`project: ${projectName}`}</span>}
                    </span>
                );
            default:
                return <span>{message || "New notification"}</span>;
        }
    };

    if (isLoading && notifications.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
                <p className="text-gray-500 text-sm">Loading notifications...</p>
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
                    className="flex items-start gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                    {/* Mark as Read Toggle */}
                    <div className="pt-2">
                        <CircularCheckbox 
                            checked={!!notification.readAt}
                            isLoading={readingIds.has(notification.id)}
                            onChange={() => handleMarkAsRead(notification.id, !!notification.readAt)}
                        />
                    </div>

                    {/* Avatar */}
                    <div className="shrink-0">
                        {notification.payload.updatedBy?.avatarUrl || notification.payload.assignedBy?.avatarUrl ? (
                            <Image
                                src={notification.payload.updatedBy?.avatarUrl || notification.payload.assignedBy?.avatarUrl || ""}
                                alt="Avatar"
                                width={40}
                                height={40}
                                className="w-10 h-10 rounded-full object-cover border border-gray-100"
                            />
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm">
                                {(notification.payload.updatedBy?.displayName || notification.payload.assignedBy?.displayName || "S").charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className={`text-sm leading-relaxed ${notification.readAt ? 'text-gray-500' : 'text-gray-700'}`}>
                            {formatNotificationMessage(notification, !!notification.readAt)}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            {calculateTimeAgo(notification.createdAt)}
                        </p>
                    </div>
                </div>
            ))}

            {/* End of list message using hasMore */}
            {!hideFooter && !hasMore && notifications.length > 0 && (
                <div className="py-8 text-center border-t border-gray-50 bg-gray-50/30">
                    <p className="text-sm text-gray-500 font-medium">✨ You&apos;ve reached the end of your notifications</p>
                </div>
            )}
        </div>
    );
};

export default NotificationList;
