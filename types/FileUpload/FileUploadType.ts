export interface FileItem {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  createdAt: string;
  uploader?: {
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
  };
}

export interface AllMediaComponentProps {
  entityId: string;
  entityType: "project" | "task";
}

export interface RawFile {
  id: string;
  originalName?: string;
  key?: string;
  name?: string;
  url: string;
  sizeBytes?: number;
  size?: number;
  mimeType?: string;
  type?: string;
  createdAt: string;
  uploader?: {
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
  };
}