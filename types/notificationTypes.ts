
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

export interface INotificationPayload {
    message?: string;
    taskId?: string;
    taskName?: string;
    taskIdentifier?: string;
    projectId?: string;
    projectName?: string;
    projectIdentifier?: string;
    changes?: string[];
    changeDetails?: Record<string, { from: unknown; to: unknown }>;
    actor?: {
        id: string;
        displayName: string;
        email: string;
        avatarUrl: string | null;
    };
    updatedBy?: {
        id: string;
        displayName: string;
        email: string;
        avatarUrl: string | null;
        role: string;
    };
    assignedBy?: {
        id: string;
        displayName: string;
        email: string;
        avatarUrl: string | null;
        role: string;
    };
    reminderId?: string;
    reminderType?: string;
    body?: string | null;
    note?: string | null;
    targetType?: string;
    targetId?: string;
    targetName?: string;
    triggerAt?: string;
    status?: string;
    chatId?: string;
    chatName?: string;
    messageId?: string;
    senderId?: string;
    senderName?: string;
    preview?: string;
}

export interface INotification {
    id: string | number;
    tenantId: string;
    userId: string;
    type: NotificationType;
    payload: INotificationPayload;
    readAt: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
}

export interface INotificationResponse {
    items: INotification[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

export interface INotificationQueryParams {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    isRead?: boolean;
    type?: NotificationType;
}

export type NotificationFilter = "all" | "new" | "unread";

