/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

export const teamsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Team Management
    createTeam: builder.mutation({
      query: (data) => ({
        url: "/teams",
        method: "POST",
        data,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const newTeam = result.data || result;
          if (newTeam) {
            const { addTeamToCache } = await import("../utils/RtkQueryTeamCacheUpdate");
            addTeamToCache(dispatch, newTeam);
          }
        } catch (err) {
          console.error("createTeam cache update failed", err);
        }
      },
    }),

    getTeams: builder.query<any, { deletedOnly?: boolean } | void>({
      query: (params) => ({
        url: "/teams",
        method: "GET",
        params,
      }),
      // transformResponse: (response: any) => response.data || response,
      providesTags: ["Team"],
    }),

    getTeamById: builder.query({
      query: (id) => ({
        url: `/teams/${id}`,
        method: "GET",
      }),
      // transformResponse: (response: any) => response.data || response,
      providesTags: ["Team"],
    }),

    updateTeam: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/teams/${id}`,
        method: "PATCH",
        data,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const updatedTeam = result.data || result;
          if (updatedTeam) {
            const { updateTeamInCache } = await import("../utils/RtkQueryTeamCacheUpdate");
            updateTeamInCache(dispatch, updatedTeam);
          }
        } catch (err) {
          console.error("updateTeam cache update failed", err);
        }
      },
    }),

    deleteTeam: builder.mutation<any, any>({
      query: (team) => ({
        url: `/teams/${team.id}`,
        method: "DELETE",
      }),
      async onQueryStarted(team, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          const { archiveTeamInCache } = await import("../utils/RtkQueryTeamCacheUpdate");
          archiveTeamInCache(dispatch, team);
        } catch (err) {
          console.error("deleteTeam cache update failed", err);
        }
      },
    }),

    restoreTeam: builder.mutation<any, string | number>({
      query: (id) => ({
        url: `/teams/${id}/restore`,
        method: "POST",
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const restoredTeam = result.data || result;
          if (restoredTeam) {
            const { restoreTeamInCache } = await import("../utils/RtkQueryTeamCacheUpdate");
            restoreTeamInCache(dispatch, restoredTeam);
          }
        } catch (err) {
          console.error("restoreTeam cache update failed", err);
        }
      },
    }),

    // Team Members
    getTeamMembers: builder.query<any, string | number>({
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
  useRestoreTeamMutation,
  useGetTeamMembersQuery,
  useAddTeamMemberMutation,
  useUpdateTeamMemberRoleMutation,
  useRemoveTeamMemberMutation,
} = teamsApi;
