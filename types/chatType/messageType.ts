/* eslint-disable @typescript-eslint/no-explicit-any */
export interface MessageResponse {
  id: string;
  chatId: string;
  senderId: string;
  sender: {
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
  };
  body: string;
  attachments: string[];
  deliveredTo: string[];
  readBy: string[];
  readByInfo: {
    readByUsers: Array<{ id: string; displayName: string }>;
    isReadByAll: boolean;
  };
  clientId?: string | null;
  replyToMessageId?: string | null;
  replyTo?: MessageResponse | null;
  isEdited: boolean;
  editedAt: string | null;
  metadata?: {
    isPending?: boolean;
    uploadingFiles?: Array<{
        id: string;
        name: string;
        type: string;
        status: 'uploading' | 'uploaded' | 'failed';
        progress: number;
    }>;
    [key: string]: any;
  };
  createdAt: string;
  updatedAt: string;
}
export interface TypingUser {
  userId: string;
  displayName: string;
}

export interface Message {
    id: string;
    senderId: string;
    text: string;
    timestamp: Date;
    attachments?: string[];
}