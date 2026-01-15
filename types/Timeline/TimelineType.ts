/* eslint-disable @typescript-eslint/no-explicit-any */



export interface TimelineEvent {
  id: string;
  eventType: string;
  timestamp: string;
  task?: any; 
  note?: any; 
  update?: ProjectUpdate;
}

export interface TimelineEventItemProps {
  event: TimelineEvent;
  onEditUpdate: (update: ProjectUpdate) => void;
  onDeleteUpdate: (id: string) => void;
  onDownloadFile: (file: UpdateFile) => void;
  onEditNote: (note: any) => void;
  onDeleteNote: (id: string) => void;
  onDeleteTask: (id: string) => void;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
}


export interface Author {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  role: string;
}

export interface ProjectNote {
  id: string;
  entityType: string;
  entityId: string;
  author: Author;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectNoteItemProps {
  note: ProjectNote;
  onEdit: (note: ProjectNote) => void;
  onDelete: (noteId: string) => void;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
}




export interface Assignee {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
}

export interface TaskCreatedEvent {
  id: string;
  taskIdentifier: string;
  name: string;
  priority: string;
  status: {
    id: string;
    name: string;
    color: string;
  };
  creator: Author;
  assignees: Assignee[];
  createdAt: string;
}

export interface TaskCreatedItemProps {
  task: TaskCreatedEvent;
  onDelete: (taskId: string) => void;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
}


export interface UpdateType {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Author {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  role: string;
}

export interface UpdateFile {
  id: string;
  originalName: string;
  url: string;
  sizeBytes: number;
  mimeType: string;
}

export interface ProjectUpdate {
  id: string;
  projectId: string;
  updateType: UpdateType;
  author: Author;
  body: string;
  files: UpdateFile[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectUpdateItemProps {
  update: ProjectUpdate;
  onEdit: (update: ProjectUpdate) => void;
  onDelete: (updateId: string) => void;
  onDownload: (file: UpdateFile) => void;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
}


export interface ActivityUpdateInputProps {
  updateText: string;
  setUpdateText: (text: string) => void;
  selectedUpdate: string;
  setSelectedUpdate: (id: string) => void;
  isEditing: boolean;
  onCancelEdit: () => void;
  onPostUpdate: () => void;
  attachedFiles: File[];
  removeFile: (index: number) => void;
  currentFiles?: UpdateFile[];
  removeCurrentFile?: (fileId: string) => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isInputFocused: boolean;
  setIsInputFocused: (focused: boolean) => void;
  updateTypes: UpdateType[];
  isLoadingTypes: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isUploading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  statusButtonRef: React.RefObject<HTMLButtonElement | null>;
  showStatusDropdown: boolean;
  setShowStatusDropdown: (show: boolean) => void;
}
