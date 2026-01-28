export type ReminderStatus = "scheduled" | "skipped" | "completed" | "canceled";
export type ReminderType = "email_followup" | "general";

export interface IReminder {
    id: string;
    tenantId: string;
    userId: string;
    body: string;
    note?: string;
    triggerAt: string;
    status: ReminderStatus;
    type: ReminderType;
    metadata?: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
    deletedAt?: string | null;
}

export interface IReminderRequest {
    triggerAt?: string;
    body?: string;
    note?: string;
}

export interface ICreateReminderRequest {
    triggerAt: string;
    body: string;
    note?: string;
}
