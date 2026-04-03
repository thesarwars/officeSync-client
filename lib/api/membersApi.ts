/* eslint-disable @typescript-eslint/no-explicit-any */

import { baseApi } from "./baseApi";

export const membersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Member Management
    getMembers: builder.query<any, { deletedOnly?: boolean } | void>({
      query: (params) => ({
        url: "/members",
        method: "GET",
        params,
      }),
      providesTags: ["Members"],
    }),

    getMemberById: builder.query({
      query: (id) => ({
        url: `/members/${id}`,
        method: "GET",
      }),
      providesTags: ["Members"],
    }),

    updateMember: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/members/${id}`,
        method: "PATCH",
        data,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const updatedMember = result.data || result;
          if (updatedMember) {
            const { updateMemberInCache } = await import("../utils/RtkQueryMemberCacheUpdate");
            updateMemberInCache(dispatch, updatedMember);
          }
        } catch (err) {
          console.error("updateMember cache update failed", err);
        }
      },
    }),

    deleteMember: builder.mutation<any, any>({
      query: (member) => ({
        url: `/members/${member.id}`,
        method: "DELETE",
      }),
      async onQueryStarted(member, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          const { archiveMemberInCache } = await import("../utils/RtkQueryMemberCacheUpdate");
          archiveMemberInCache(dispatch, member);
        } catch (err) {
          console.error("deleteMember cache update failed", err);
        }
      },
    }),

    restoreMember: builder.mutation<any, string | number>({
      query: (id) => ({
        url: `/members/${id}/restore`,
        method: "POST",
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const restoredMember = result.data || result;
          if (restoredMember) {
            const { restoreMemberInCache } = await import("../utils/RtkQueryMemberCacheUpdate");
            restoreMemberInCache(dispatch, restoredMember);
          }
        } catch (err) {
          console.error("restoreMember cache update failed", err);
        }
      },
    }),

    // My Profile & Preferences
    getMyProfile: builder.query({
      query: () => ({
        url: "/members/me/profile",
        method: "GET",
      }),
      providesTags: ["Members"],
    }),

    updateMyProfile: builder.mutation({
      query: (data) => ({
        url: "/members/me/profile",
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Members"],
    }),

    getMyPreferences: builder.query({
      query: () => ({
        url: "/members/me/preferences",
        method: "GET",
      }),
      providesTags: ["Members"],
    }),

    updateMyPreferences: builder.mutation({
      query: (data) => ({
        url: "/members/me/preferences",
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Members"],
    }),
  }),
});

export const {
  useGetMembersQuery,
  useGetMemberByIdQuery,
  useUpdateMemberMutation,
  useDeleteMemberMutation,
  useRestoreMemberMutation,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useGetMyPreferencesQuery,
  useUpdateMyPreferencesMutation,
} = membersApi;
