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

    handleOutlookCallback: builder.mutation({
      query: ({ code, state }: { code: string; state: string }) => ({
        url: `/integrations/outlook/callback?code=${code}&state=${state}`,
        method: "GET",
      }),
      invalidatesTags: ["Integration"],
    }),

    getOutlookIntegrationStatus: builder.query({
      query: ({ type }: { type: string }) => ({
        url: `/integrations/outlook/status?type=${type}`,
        method: "GET",
      }),
      providesTags: ["Integration"],
    }),

    disconnectOutlookIntegration: builder.mutation({
      query: ({ type }: { type: string }) => ({
        url: `/integrations/outlook?type=${type}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Integration"],
    }),
  }),
});

export const {
  useGetUserIntegrationsQuery,
  useInitiateOutlookIntegrationMutation,
  useHandleOutlookCallbackMutation,
  useGetOutlookIntegrationStatusQuery,
  useDisconnectOutlookIntegrationMutation,
} = integrationApi;
