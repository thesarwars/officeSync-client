export interface Guest {
  id: string;
  name: string;
  email: string;
  /** Guests always carry the "guest" role. */
  role: "guest";
  /** ISO date string for when the invitation was sent. */
  invitedAt: string;
  /** Names of the projects the guest was invited to. */
  projects: string[];
  status: "Invited";
}

/** Payload shape sent when inviting a guest (wired to the API later). */
export interface InviteGuestPayload {
  email: string;
  projectIds: string[];
  role: "guest";
}
