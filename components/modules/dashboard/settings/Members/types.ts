export type FilterStatus = "All" | "Active" | "Invited";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  joined: string;
  lastSeen: string;
  status: "Active";
  avatarUrl: string | null;
  teamId?: string;
  teamName?: string;
}

export interface Invite {
  id: string;
  name: string;
  email: string;
  role: string;
  joined: string;
  lastSeen: string;
  status: "Invited";
  avatarUrl: null;
  teamId?: string;
}

export type UnifiedMember = Member | Invite;
