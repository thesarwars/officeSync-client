export interface EmailRecipient {
  email: string;
  name: string;
}

export interface EmailFlag {
  flagStatus: string;
}

export interface EmailAttachment {
  id: string;
  name: string;
  contentType: string;
  size: number;
  isInline: boolean;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  subject: string;
  from: EmailRecipient;
  toRecipients: EmailRecipient[];
  ccRecipients: EmailRecipient[];
  bccRecipients: EmailRecipient[];
  bodyPreview: string;
  body?: {
    contentType: string;
    content: string;
  };
  uniqueBody?: {
    contentType: string;
    content: string;
  };
  isRead: boolean;
  isDraft: boolean;
  hasAttachments: boolean;
  attachments: EmailAttachment[];
  importance: "low" | "normal" | "high";
  receivedDateTime: string;
  sentDateTime: string;
  flag: EmailFlag;
  reminder?: {
    id: string;
    title: string | null;
    note: string | null;
    triggerAt: string;
    status: string;
    statusChangedAt: string | null;
  } | null;
}

export interface ConversationResponse {
  id: string;
  topic: string;
  messages: ConversationMessage[];
  totalCount: number;
  reminder?: {
    id: string;
    title: string | null;
    note: string | null;
    triggerAt: string;
    status: string;
    statusChangedAt: string | null;
  } | null;
}
