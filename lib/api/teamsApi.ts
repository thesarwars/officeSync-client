import { baseApi } from "./baseApi";

const teamsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Team Management
    createTeam: builder.mutation({
      query: (data) => ({
        url: "/teams",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Team"],
    }),

    getTeams: builder.query({
      query: () => ({
        url: "/teams",
        method: "GET",
      }),
      providesTags: ["Team"],
    }),

    getTeamById: builder.query({
      query: (id) => ({
        url: `/teams/${id}`,
        method: "GET",
      }),
      providesTags: ["Team"],
    }),

    updateTeam: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/teams/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Team"],
    }),

    deleteTeam: builder.mutation({
      query: (id) => ({
        url: `/teams/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Team"],
    }),

    // Team Members
    getTeamMembers: builder.query({
      query: (id) => ({
        url: `/teams/${id}/members`,
        method: "GET",
      }),
      providesTags: ["Team"],
    }),

    addTeamMember: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/teams/${id}/members`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Team"],
    }),

    updateTeamMemberRole: builder.mutation({
      query: ({ id, userId, ...data }) => ({
        url: `/teams/${id}/members/${userId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Team"],
    }),

    removeTeamMember: builder.mutation({
      query: ({ id, userId }) => ({
        url: `/teams/${id}/members/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Team"],
    }),
  }),
});

export const {
  useCreateTeamMutation,
  useGetTeamsQuery,
  useGetTeamByIdQuery,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
  useGetTeamMembersQuery,
  useAddTeamMemberMutation,
  useUpdateTeamMemberRoleMutation,
  useRemoveTeamMemberMutation,
} = teamsApi;
