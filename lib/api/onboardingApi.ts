import { baseApi } from "./baseApi";

export const onboardingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    setupTenant: builder.mutation({
      query: (data) => ({
        url: "/onboarding/tenant",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Onboarding"],
    }),
    createTeam: builder.mutation({
      query: (data) => ({
        url: "/onboarding/team",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Onboarding"],
    }),
    inviteMembers: builder.mutation({
      query: (data) => ({
        url: "/onboarding/invite",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Onboarding"],
    }),
    startTrial: builder.mutation({
      query: () => ({
        url: "/onboarding/start-trial",
        method: "POST",
      }),
      invalidatesTags: ["Onboarding"],
    }),
    getOnboardingStatus: builder.query({
      query: () => ({
        url: "/onboarding/status",
        method: "GET",
      }),
      providesTags: ["Onboarding"],
    }),
  }),
});

export const {
  useSetupTenantMutation,
  useCreateTeamMutation,
  useInviteMembersMutation,
  useStartTrialMutation,
  useGetOnboardingStatusQuery,
} = onboardingApi;
