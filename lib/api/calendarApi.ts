/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

export const calendarApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCalendars: builder.query({
      query: () => ({
        url: "/calendar",
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Calendar"],
    }),

    listCalendarEvents: builder.query({
      query: (params: {
        startDateTime?: string;
        endDateTime?: string;
        filter?: string;
        top?: number;
        skip?: number;
      }) => ({
        url: "/calendar/events",
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Calendar"],
    }),

    getSingleEvent: builder.query({
      query: (id: string) => ({
        url: `/calendar/events/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Calendar"],
    }),

    respondToEventInvitation: builder.mutation({
      query: ({ id, data }: { id: string; data: { response: "accepted" | "declined" | "tentative"; comment?: string; sendResponse?: boolean } }) => ({
        url: `/calendar/events/${id}/respond`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Calendar"],
    }),
  }),
});

export const {
  useGetCalendarsQuery,
  useListCalendarEventsQuery,
  useGetSingleEventQuery,
  useRespondToEventInvitationMutation,
} = calendarApi;
