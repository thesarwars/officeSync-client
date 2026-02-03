export type ReminderStatus = "scheduled" | "skipped" | "completed" | "canceled";
export type ReminderType = "email_followup" | "general";

export interface IReminder {
    id: string;
    tenantId: string;
    userId: string;
    type: ReminderType;
    targetType?: string;
    targetId?: string;
    conversationId?: string;
    triggerAt: string;
    ruleText?: string;
    body?: string;
    title?: string;
    note?: string;
    status: ReminderStatus;
    statusChangedAt?: string;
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
    title?: string;
    note?: string;
}
