/* eslint-disable @typescript-eslint/no-explicit-any */
import { Socket } from 'socket.io-client';

// Socket Context
export interface SocketContextValue {
  socket: Socket | null;
  isConnected: boolean;
  connectionError: string | null;

}

// Connection Events
export interface ConnectionAcknowledged {
  userId: string;
  tenantId: string;
  timestamp: string;
}

// Notification Events
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  payload: {
    message?: string;
    actor?: {
      id: string;
      displayName: string;
      email: string;
      avatarUrl: string | null;
    };
    [key: string]: any;
  };
  createdAt: string;
}

export type NotificationType = 
  | 'project_assigned' | 'project_lead_assigned' | 'project_updated' 
  | 'project_status_changed' | 'project_comment'
  | 'task_assigned' | 'task_updated' | 'task_status_changed' | 'task_comment'
  | 'mention' | 'reminder'
  | 'email_new' | 'email_reply'
  | 'calendar_event' | 'calendar_event_updated'
  | 'team_invite' | 'team_member_added' | 'team_member_removed'
  | 'chat_message' | 'file_uploaded';

// Email Events (via Microsoft Graph Webhook)
export interface EmailAddress {
  emailAddress: {
    name: string;
    address: string;
  };
}

export interface EmailNewEvent {
  messageId: string;
  conversationId: string;
  from: EmailAddress;
  subject: string;
  bodyPreview: string;
  isRead: boolean;
  receivedDateTime: string; // ISO 8601 timestamp
  hasAttachments: boolean;
}

// Reminder Events
export interface ReminderEvent {
  id: string;
  userId: string;
  type: string;
  body: string;
  title?: string;
  note?: string;
  targetType?: 'project' | 'task' | 'message';
  targetId?: string;
  conversationId?: string;
  triggerAt: string;
  status?: string;
}

// Presence Events
export interface PresenceData {
  userId: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastSeen: string;
  displayName?: string;
  avatarUrl?: string;
}

// Project Events
export interface ProjectUpdate {
  projectId: string;
  changes: any; // Can be array of strings or Record<string, any>
  changeDetails?: Record<string, { from: any; to: any }>;
  updatedBy: string;
  timestamp: string;
}

export interface ProjectStatusChanged {
  projectId: string;
  oldStatus: string;
  newStatus: string;
  updatedBy: string;
  timestamp: string;
}

export interface ProjectMemberChanged {
  projectId: string;
  userId: string;
  role?: string;
  addedBy?: string;
  removedBy?: string;
  timestamp: string;
}

// Task Events
export interface TaskUpdate {
  taskId: string;
  projectId: string;
  changes: string[]; // Array of field names that changed
  changeDetails?: Record<string, { from: any; to: any }>; // keyed by field name
  actor?: {
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
  };
  updatedBy?: string;
  timestamp: string;
}

export interface TaskStatusChanged {
  taskId: string;
  projectId: string;
  oldStatus: string;
  newStatus: string;
  updatedBy: string;
  timestamp: string;
}

export interface TaskAssignment {
  taskId: string;
  projectId: string;
  userId: string;
  assignedBy?: string;
  unassignedBy?: string;
  timestamp: string;
}

// Chat Events (Future Implementation)
export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  body: string;
  attachments?: string[];
  createdAt: string;
}

export interface ChatTyping {
  chatId: string;
  userId: string;
  displayName: string;
  avatarUrl?: string;
}
