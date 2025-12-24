//here is send

export interface EmailRecipientDto {
  email: string;
  name?: string;
}

export interface SetFollowUpDto {
  dueDateTime?: string;
  dueDateString?: string;
}

export type EmailImportance = "low" | "normal" | "high";

export interface SendEmail {
  toRecipients: EmailRecipientDto[];

  ccRecipients?: EmailRecipientDto[];
  bccRecipients?: EmailRecipientDto[];

  subject: string;
  body: string;

  bodyType?: string; // default: "HTML"
  importance?: EmailImportance; // default: "normal"

  attachmentIds?: string[];

  followUpReminder?: SetFollowUpDto;
}




export interface ReplyEmail {
  body: string;
  bodyType?: string; // default: "HTML"
  replyAll?: boolean; // default: false
}

export interface ForwardEmail {
  toRecipients: EmailRecipientDto[];
  comment?: string; //body
}

