/* eslint-disable @typescript-eslint/no-explicit-any */
// Participant inside a chat
export interface ChatParticipant {
  id: string;
  displayName: string;
  email: string;
  avatarUrl?: string | null;
  isMuted: boolean;
  isPinned: boolean;
  isArchived: boolean;
  isAdmin: boolean;
  lastReadAt?: string | null;
  joinedAt: string;
  leftAt?: string | null;
}

// Last message summary
export interface ChatLastMessage {
  id: string;
  body: string;
  senderId: string;
  senderName: string;
  createdAt: string;
}

// Chat entity
export interface Chat {
  id: string;
  tenantId: string;
  type: "direct" | "group";
  scopeType: "project" | "task" | "global";
  scopeId?: string | Record<string, any>;
  createdBy: string;

  name?: string | null;
  avatar?: string | null;
  description?: string | null;

  displayName: string;
  displayAvatar?: string | null;

  participants: ChatParticipant[];

  lastMessage?: ChatLastMessage | null;
  unreadCount: number;

  createdAt: string;
  updatedAt: string;
}

// Chat list / export response
export interface ChatExport {
  chats: Chat[];
  total: number;
  page: number;
  limit: number;
}

export interface Member {
    id: string;
    name: string;
    avatar?: string | null;
    isActive: boolean;
    leftAt?: string | null;
}
