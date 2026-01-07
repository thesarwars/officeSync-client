export interface TeamCreator {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  role: string;
}

export interface Team {
  id: string;
  name: string;
  identifier: string;
  icon: string;
  creator: TeamCreator;
  memberCount: number;
  projectCount: number;
  taskCount: number;
  createdAt: string;
  updatedAt: string;
  status?: "Active" | "Inactive"; // Made optional as it's used for UI filtering
}
