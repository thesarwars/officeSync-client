import { ProjectGuest } from "./types";

/**
 * Mock guests for a project. Replaced by a real API query once the backend
 * provides the project-guests endpoint.
 */
export const mockProjectGuests: ProjectGuest[] = [
  {
    id: "pg-001",
    name: "Daniel Foster",
    email: "daniel.foster@brightlabs.io",
    invitedAt: "2026-06-18",
    status: "Accepted",
  },
  {
    id: "pg-002",
    name: "Maria Gomez",
    email: "maria.gomez@nimbus.co",
    invitedAt: "2026-06-17",
    status: "Pending",
  },
  {
    id: "pg-003",
    name: "Kevin Park",
    email: "kevin.park@pixelforge.design",
    invitedAt: "2026-06-15",
    status: "Accepted",
  },
  {
    id: "pg-004",
    name: "Aisha Rahman",
    email: "aisha.rahman@orbithq.com",
    invitedAt: "2026-06-12",
    status: "Pending",
  },
];
