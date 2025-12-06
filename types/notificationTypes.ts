export interface INotification {
    id: number;
    taskName: string;
    summary: string;
    isRead: boolean;
    image: string; // Path to SVG image
    createdAt: Date;
    updatedAt: Date;
}

export type NotificationFilter = "all" | "new" | "unread";
