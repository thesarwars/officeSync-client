
import { baseApi } from "./baseApi";

const membersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Member Management
    getMembers: builder.query({
      query: () => ({
        url: "/members",
        method: "GET",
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
      invalidatesTags: ["Members"],
    }),

    deleteMember: builder.mutation({
      query: (id) => ({
        url: `/members/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Members"],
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
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useGetMyPreferencesQuery,
  useUpdateMyPreferencesMutation,
} = membersApi;
