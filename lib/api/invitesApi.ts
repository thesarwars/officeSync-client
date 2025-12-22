import { baseApi } from "./baseApi";

const invitesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createInvite: builder.mutation({
      query: (data) => ({
        url: "/invites",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Invite"],
    }),

    getInvites: builder.query({
      query: () => ({
        url: "/invites",
        method: "GET",
      }),
      providesTags: ["Invite"],
    }),

    getPendingInvites: builder.query({
      query: () => ({
        url: "/invites/pending",
        method: "GET",
      }),
      providesTags: ["Invite"],
    }),

    getInviteStatus: builder.query({
      query: (token) => ({
        url: `/invites/${token}/status`,
        method: "GET",
      }),
      providesTags: ["Invite"],
    }),

    acceptInvite: builder.mutation({
      query: ({ token, ...data }) => ({
        url: `/invites/${token}/accept`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Invite", "Members"],
    }),

    resendInvite: builder.mutation({
      query: (id) => ({
        url: `/invites/${id}/resend`,
        method: "POST",
      }),
      invalidatesTags: ["Invite"],
    }),

    cancelInvite: builder.mutation({
      query: (id) => ({
        url: `/invites/${id}/cancel`,
        method: "POST",
      }),
      invalidatesTags: ["Invite"],
    }),

    deleteInvite: builder.mutation({
      query: (id) => ({
        url: `/invites/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Invite"],
    }),
  }),
});

export const {
  useCreateInviteMutation,
  useGetInvitesQuery,
  useGetPendingInvitesQuery,
  useGetInviteStatusQuery,
  useAcceptInviteMutation,
  useResendInviteMutation,
  useCancelInviteMutation,
  useDeleteInviteMutation,
} = invitesApi;
