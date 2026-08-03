import { baseApi } from "./baseApi";

/**
 * Guest passwordless auth (EPIC-02, STORY-014).
 * Kept separate from the admin guestsApi (list/invite/revoke).
 */
export const guestAuthApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Always resolves 200; the response reveals nothing about whether the email exists.
    requestGuestLink: builder.mutation<{ message: string }, { email: string }>({
      query: (data) => ({
        url: "/auth/guest/request-link",
        method: "POST",
        data,
      }),
    }),

    // Consumes the magic-link token and returns a guest-scoped session.
    verifyGuestToken: builder.mutation({
      query: (data: { token: string }) => ({
        url: "/auth/guest/verify",
        method: "POST",
        data,
      }),
    }),
  }),
});

export const { useRequestGuestLinkMutation, useVerifyGuestTokenMutation } = guestAuthApi;
