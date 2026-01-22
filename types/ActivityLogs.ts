/* eslint-disable @typescript-eslint/no-explicit-any */

export type ActivityAction =
  | 'status_changed'
  | 'assignee_added'
  | 'assignee_removed'
  | 'lead_changed'
  | 'team_changed'
  | 'priority_changed'
  | 'label_added'
  | 'label_removed'
  | 'dates_changed'
  | 'budget_changed'
  | 'comment_added'
  | 'comment_changed'
  | 'comment_removed'
  | 'note_added'
  | 'note_changed'
  | 'note_removed'
  | 'file_uploaded'
  | 'file_removed'
  | 'update_posted'
  | 'update_changed'
  | 'update_removed'
  | 'email_linked'
  | 'email_unlinked'
  | 'message_linked'
  | 'message_unlinked'
  | 'task_created'
  | 'subtask_created'
  | 'parent_changed'
  | 'project_changed'
  | 'created'
  | 'updated'
  | 'deleted';


export interface ActivityActor {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  role: string;
}

export interface ActivityPayload {
  field?: string;
  oldValue?: any;
  newValue?: any;
  task?: {
    id: string;
    name: string;
    taskIdentifier: string;
  };
  subtask?: {
    id: string;
    name: string;
  };
  assignee?: {
    id: string;
    displayName: string;
  };
  lead?: {
    id: string;
    displayName: string;
  };
  team?: {
    id: string;
    name: string;
  };
  label?: {
    id: string;
    name: string;
    color: string;
  };
  file?: {
    id: string;
    name: string;
  };
  commentId?: string;
  noteId?: string;
  updateId?: string;
  updateType?: {
    id: string;
    icon: string;
    name: string;
    color: string;
  };
  preview?: string;
  [key: string]: any;
}

export interface ActivityLog {
  id: string;
  entityType: 'project' | 'task';
  entityId: string;
  action: ActivityAction;
  actor: ActivityActor;
  payload: ActivityPayload;
  createdAt: string;
}

export interface ActivityMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ActivityResponse {
  success: boolean;
  data: {
    data: ActivityLog[];
    meta: ActivityMeta;
  };
  timestamp: string;
  path: string;
}
