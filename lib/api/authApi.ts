import { baseApi } from "./baseApi";

const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    authenticate: builder.mutation({
      query: (action: string) => ({
        url: `/auth/authenticate?action=${action}`,
        method: "POST",
        withCredentials: false,
      }),
      invalidatesTags: ["Auth"],
    }),
    authCallback: builder.query({
      query: ({ code, state }: { code: string; state: string }) => ({
        url: `/auth/callback?code=${code}&state=${state}`,
        method: "GET",
      }),
    }),
  }),
});

export const { useAuthenticateMutation, useAuthCallbackQuery } = authApi;
