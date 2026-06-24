/** A project reference attached to a guest (id + display name). */
export interface GuestProject {
  id: string;
  name: string;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  /** Guests always carry the "guest" role. */
  role: "guest";
  /** ISO date string for when the invitation was sent. */
  invitedAt: string;
  /** Projects the guest was invited to. */
  projects: GuestProject[];
  /** Invitation lifecycle status. */
  status: GuestStatus;
}

export type GuestStatus = "Pending" | "Accepted";

/**
 * Active filter for the guests list.
 * - `all`     → no filtering
 * - `status`  → filter by invitation status (Pending / Accepted)
 * - `project` → filter by a selected project
 */
export type GuestFilter =
  | { type: "all" }
  | { type: "status"; status: GuestStatus }
  | { type: "project"; projectId: string; projectName: string };

/** Payload shape sent when inviting a guest (wired to the API later). */
export interface InviteGuestPayload {
  email: string;
  projectIds: string[];
  role: "guest";
}
