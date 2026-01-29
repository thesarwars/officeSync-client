/* eslint-disable @typescript-eslint/no-explicit-any */
export type NotificationType =
    | "project_assigned"
    | "project_lead_assigned"
    | "project_updated"
    | "project_status_changed"
    | "project_comment"
    | "task_assigned"
    | "task_updated"
    | "task_status_changed"
    | "task_comment"
    | "mention"
    | "reminder"
    | "email_new"
    | "email_reply"
    | "calendar_event"
    | "calendar_event_updated"
    | "team_invite"
    | "team_member_added"
    | "team_member_removed"
    | "chat_message"
    | "file_uploaded";

export interface INotification {
    id: string | number;
    type: NotificationType;
    taskName?: string; // Kept for compatibility, might be title in some contexts
    title?: string;
    summary: string;
    isRead: boolean;
    image?: string;
    metadata?: Record<string, any>;
    createdAt: string | Date;
    updatedAt: string | Date;
}

export interface INotificationQueryParams {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    isRead?: boolean;
    type?: NotificationType;
    dateFrom?: string;
    dateTo?: string;
}

export type NotificationFilter = "all" | "new" | "unread";

