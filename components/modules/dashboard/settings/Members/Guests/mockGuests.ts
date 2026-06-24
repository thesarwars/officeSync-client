import { Guest, GuestProject } from "./types";

/**
 * Mock projects used for design. These mirror the shape returned by
 * `useGetAllProjectsQuery` (id + name) so the same names show up in the
 * project filter and on each guest row. Replaced by real data once the
 * backend provides the guests endpoint.
 */
export const mockProjects: GuestProject[] = [
  { id: "prj-001", name: "Website Redesign" },
  { id: "prj-002", name: "Mobile App" },
  { id: "prj-003", name: "Marketing Campaign" },
  { id: "prj-004", name: "Brand Identity" },
  { id: "prj-005", name: "Q3 Roadmap" },
  { id: "prj-006", name: "Data Migration" },
];

const byName = (name: string): GuestProject =>
  mockProjects.find((p) => p.name === name) ?? { id: name, name };

/**
 * Mock guests used for design. Replaced by a real API query once the backend
 * provides the guests endpoint.
 */
export const mockGuests: Guest[] = [
  {
    id: "gst-001",
    name: "Daniel Foster",
    email: "daniel.foster@brightlabs.io",
    role: "guest",
    invitedAt: "2026-06-18",
    projects: [byName("Website Redesign"), byName("Mobile App")],
    status: "Pending",
  },
  {
    id: "gst-002",
    name: "Maria Gomez",
    email: "maria.gomez@nimbus.co",
    role: "guest",
    invitedAt: "2026-06-17",
    projects: [byName("Marketing Campaign")],
    status: "Accepted",
  },
  {
    id: "gst-003",
    name: "Kevin Park",
    email: "kevin.park@pixelforge.design",
    role: "guest",
    invitedAt: "2026-06-15",
    projects: [byName("Brand Identity"), byName("Website Redesign")],
    status: "Pending",
  },
  {
    id: "gst-004",
    name: "Aisha Rahman",
    email: "aisha.rahman@orbithq.com",
    role: "guest",
    invitedAt: "2026-06-14",
    projects: [byName("Q3 Roadmap")],
    status: "Accepted",
  },
  {
    id: "gst-005",
    name: "Tomás Alvarez",
    email: "tomas.alvarez@quanta.ai",
    role: "guest",
    invitedAt: "2026-06-12",
    projects: [byName("Data Migration")],
    status: "Pending",
  },
  {
    id: "gst-006",
    name: "Hannah Lee",
    email: "hannah.lee@meadowsoft.com",
    role: "guest",
    invitedAt: "2026-06-10",
    projects: [byName("Mobile App")],
    status: "Accepted",
  },
  {
    id: "gst-007",
    name: "Oliver Schmidt",
    email: "oliver.schmidt@hexapod.io",
    role: "guest",
    invitedAt: "2026-06-09",
    projects: [
      byName("Website Redesign"),
      byName("Marketing Campaign"),
      byName("Q3 Roadmap"),
    ],
    status: "Pending",
  },
  {
    id: "gst-008",
    name: "Priya Nair",
    email: "priya.nair@lumenly.com",
    role: "guest",
    invitedAt: "2026-06-07",
    projects: [byName("Brand Identity")],
    status: "Accepted",
  },
  {
    id: "gst-009",
    name: "Lucas Moreau",
    email: "lucas.moreau@driftbox.app",
    role: "guest",
    invitedAt: "2026-06-05",
    projects: [byName("Data Migration"), byName("Mobile App")],
    status: "Pending",
  },
  {
    id: "gst-010",
    name: "Sara Bianchi",
    email: "sara.bianchi@vela.studio",
    role: "guest",
    invitedAt: "2026-06-03",
    projects: [byName("Q3 Roadmap")],
    status: "Accepted",
  },
  {
    id: "gst-011",
    name: "Yusuf Demir",
    email: "yusuf.demir@tideworks.io",
    role: "guest",
    invitedAt: "2026-06-01",
    projects: [byName("Website Redesign")],
    status: "Pending",
  },
  {
    id: "gst-012",
    name: "Emily Carter",
    email: "emily.carter@zephyr.com",
    role: "guest",
    invitedAt: "2026-05-29",
    projects: [byName("Marketing Campaign"), byName("Brand Identity")],
    status: "Accepted",
  },
  {
    id: "gst-013",
    name: "Noah Williams",
    email: "noah.williams@bramble.co",
    role: "guest",
    invitedAt: "2026-05-27",
    projects: [byName("Mobile App")],
    status: "Pending",
  },
];
