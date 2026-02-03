/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

export const emailApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMailFolders: builder.query({
      query: () => ({
        url: "/email/folders",
        method: "GET",
      }),
      transformResponse: (response: any) => {
        // Extract the nested data object from the API response
        return response.data || response;
      },
      providesTags: ["Email"],
    }),

    listEmailMessages: builder.query({
      query: (params: {
        folder?: string;
        search?: string;
        filter?: string;
        top?: number;
        skip?: number;
        unreadOnly?: boolean;
      }) => ({
        url: "/email/messages",
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => {
        // Extract the nested data object from the API response
        return response.data || response;
      },
      providesTags: ["Email"],
    }),

    sendEmail: builder.mutation({
      query: (data) => ({
        url: "/email/messages",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Email","Project","Task"],
    }),

    getSingleMessage: builder.query({
      query: (id: string) => ({
        url: `/email/messages/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => {
        // Extract the nested data object from the API response
        return response.data || response;
      },
      providesTags: ["Email"],
    }),

    getEmailConversation: builder.query({
      query: (id: string) => ({
        url: `/email/conversations/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => {
        // Extract the nested data object from the API response
        return response.data || response;
      },
      providesTags: ["Email"],
    }),

    replyToEmail: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/email/messages/${id}/reply`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Email"],
    }),

    forwardEmail: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/email/messages/${id}/forward`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Email"],
    }),

    setFollowUpReminder: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/email/messages/${id}/followup-reminder`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Email","Reminder"],
    }),

    markEmailAsRead: builder.mutation({
      query: (id: string) => ({
        url: `/email/messages/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Email"],
    }),

    markAsUnread: builder.mutation({
      query: (id: string) => ({
        url: `/email/messages/${id}/unread`,
        method: "PATCH",
      }),
      invalidatesTags: ["Email"],
    }),

    markMultipleEmailsAsRead: builder.mutation({
      query: (data: { messageIds: string[] }) => ({
        url: "/email/messages/mark-read",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Email"],
    }),

    markMultipleAsUnread: builder.mutation({
      query: (data: { messageIds: string[] }) => ({
        url: "/email/messages/mark-unread",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Email"],
    }),
  }),
});

export const {
  useGetMailFoldersQuery,
  useListEmailMessagesQuery,
  useSendEmailMutation,
  useGetSingleMessageQuery,
  useGetEmailConversationQuery,
  useReplyToEmailMutation,
  useForwardEmailMutation,
  useSetFollowUpReminderMutation,
  useMarkEmailAsReadMutation,
  useMarkAsUnreadMutation,
  useMarkMultipleEmailsAsReadMutation,
  useMarkMultipleAsUnreadMutation,
} = emailApi;
