export interface EmailRecipient {
  email: string;
  name: string;
}

export interface EmailFlag {
  flagStatus: string;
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
  attachments: unknown[];
  importance: "low" | "normal" | "high";
  receivedDateTime: string;
  sentDateTime: string;
  flag: EmailFlag;
}

export interface ConversationResponse {
  messages: ConversationMessage[];
  totalCount: number;
}
