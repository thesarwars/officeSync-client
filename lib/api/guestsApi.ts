import { baseApi } from "./baseApi";
import type { Guest } from "@/components/modules/dashboard/settings/Members/Guests/types";

/** Backend shape from GET /guests (envelope-unwrapped). */
interface GuestApiRow {
  userId: string;
  email: string;
  displayName: string;
  projects: { projectId: string; projectName: string; grantedAt: string }[];
}

/** Map the backend guest row to the shape the guest UI already renders. */
function toGuest(row: GuestApiRow): Guest {
  const invitedAt = row.projects
    .map((p) => p.grantedAt)
    .sort()
    .at(0);
  return {
    id: row.userId,
    name: row.displayName,
    email: row.email,
    role: "guest",
    invitedAt: invitedAt ?? "",
    projects: row.projects.map((p) => ({ id: p.projectId, name: p.projectName })),
    // Guests are provisioned active on invite (they sign in passwordlessly).
    status: "Accepted",
  };
}

export const guestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listGuests: builder.query<Guest[], { projectId?: string } | void>({
      query: (params) => ({
        url: params?.projectId ? `/guests?projectId=${params.projectId}` : "/guests",
        method: "GET",
      }),
      transformResponse: (response: { data?: GuestApiRow[] } | GuestApiRow[]): Guest[] => {
        const rows = Array.isArray(response) ? response : response?.data ?? [];
        return rows.map(toGuest);
      },
      providesTags: ["Guest"],
    }),

    inviteGuest: builder.mutation<unknown, { email: string; projectIds: string[] }>({
      query: (data) => ({
        url: "/invites",
        method: "POST",
        data: { ...data, role: "guest" },
      }),
      invalidatesTags: ["Guest", "Invite"],
    }),

    revokeGuest: builder.mutation<unknown, { userId: string; projectId?: string }>({
      query: ({ userId, projectId }) => ({
        url: projectId ? `/guests/${userId}?projectId=${projectId}` : `/guests/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Guest"],
    }),
  }),
});

export const { useListGuestsQuery, useInviteGuestMutation, useRevokeGuestMutation } = guestsApi;
