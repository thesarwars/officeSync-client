import { baseApi } from "./baseApi";

export const onboardingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    setupOnboardingTenant: builder.mutation({
      query: (data) => ({
        url: "/onboarding/tenant",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Onboarding"],
    }),
    createOnboardingTeam: builder.mutation({
      query: (data) => ({
        url: "/onboarding/team",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Onboarding"],
    }),
    inviteOnboardingMembers: builder.mutation({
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
  useSetupOnboardingTenantMutation,
  useCreateOnboardingTeamMutation,
  useInviteOnboardingMembersMutation,
  useStartTrialMutation,
  useGetOnboardingStatusQuery,
} = onboardingApi;
