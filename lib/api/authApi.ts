import { baseApi } from "./baseApi";

interface AuthenticateResponse {
  success: boolean;
  data: {
    authUrl: string;
    state: string;
    action: string;
  };
  message?: string;
  timestamp: string;
  path: string;
}

const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    authenticate: builder.mutation<AuthenticateResponse, { action: string; redirectTo?: string }>({
      query: ({ action, redirectTo }) => {
        const params = new URLSearchParams({ action });
        if (redirectTo) {
          params.set('redirectTo', redirectTo);
        }
        return {
          url: `/auth/authenticate?${params.toString()}`,
          method: "POST",
          withCredentials: false,
        };
      },
      invalidatesTags: ["Auth"],
    }),
    authCallback: builder.query({
      query: ({ code, state }: { code: string; state: string }) => ({
        url: `/auth/callback?code=${code}&state=${state}`,
        method: "GET",
      }),
    }),
    authMe: builder.query({
      query: () => ({
        url: `/auth/me`,
        method: "GET",
      }),
    }),
  }),
});

export const { useAuthenticateMutation, useAuthCallbackQuery, useAuthMeQuery } = authApi;
