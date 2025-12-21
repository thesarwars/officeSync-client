import { baseApi } from "./baseApi";

const integrationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUserIntegrations: builder.query({
      query: () => ({
        url: "/integrations",
        method: "GET",
      }),
      providesTags: ["Integration"],
    }),

    initiateOutlookIntegration: builder.mutation({
      query: (data) => ({
        url: "/integrations/outlook/initiate",
        method: "POST",
        data,
      }),
    }),

    handleOutlookCallback: builder.query({
      query: ({ code, state }: { code: string; state: string }) => ({
        url: `/integrations/outlook/callback?code=${code}&state=${state}`,
        method: "GET",
      }),
    }),

    getOutlookIntegrationStatus: builder.query({
      query: () => ({
        url: "/integrations/outlook/status",
        method: "GET",
      }),
      providesTags: ["Integration"],
    }),

    disconnectOutlookIntegration: builder.mutation({
      query: () => ({
        url: "/integrations/outlook",
        method: "DELETE",
      }),
      invalidatesTags: ["Integration"],
    }),
  }),
});

export const {
  useGetUserIntegrationsQuery,
  useInitiateOutlookIntegrationMutation,
  useHandleOutlookCallbackQuery,
  useGetOutlookIntegrationStatusQuery,
  useDisconnectOutlookIntegrationMutation,
} = integrationApi;
