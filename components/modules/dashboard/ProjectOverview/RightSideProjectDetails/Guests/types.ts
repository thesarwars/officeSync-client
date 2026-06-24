/** A guest invited to a specific project (project-scoped view). */
export interface ProjectGuest {
  id: string;
  name: string;
  email: string;
  /** ISO date string for when the invitation was sent. */
  invitedAt: string;
  /** Invitation lifecycle status. */
  status: "Pending" | "Accepted";
}
