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
}

export type UnifiedMember = Member | Invite;
