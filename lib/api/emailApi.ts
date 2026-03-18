/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";
import { updateMarkEmailAsReadCache, updateMarkEmailAsUnreadCache, updateMessageInConversationCache } from "../utils/RtkQueryEmailCacheUpdate";
import { RootState } from "../store";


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
      providesTags: (result, error, params) => {
        const messages = result?.messages || result || [];
        const folderId = `LIST_${params.folder || 'inbox'}`;
        const tags: any[] = [{ type: 'emailList', id: folderId }];
        
        if (Array.isArray(messages)) {
          messages.forEach((m: any) => {
            tags.push({ type: 'emailList' as const, id: m.id });
            tags.push({ type: 'emailMessage' as const, id: m.id });
          });
        }
        return tags;
      },
    }),

    sendEmail: builder.mutation({
      query: (data) => ({
        url: "/email/messages",
        method: "POST",
        data,
      }),
      invalidatesTags: (result, error, arg: any) => {
        const tags: any[] = [{ type: 'emailList', id: 'LIST_sentitems' }, "ProjectLinkedEmail", "TaskLinkedEmail"];
        if (arg?.followUpReminder) {
          tags.push("Reminder");
        }
        return tags;
      },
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
      providesTags: (result, error, id) => [{ type: "emailMessage", id }],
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
      providesTags: (result, error, id) => {
        const messages = result?.messages || result || [];
        const tags: any[] = [{ type: 'Conversation', id }];
        if (Array.isArray(messages)) {
          messages.forEach((m: any) => {
            tags.push({ type: 'emailMessage' as const, id: m.id });
          });
        }
        return tags;
      },
    }),

    replyToEmail: builder.mutation({
      query: ({ id, data }: { id: string; conversationId: string; data: any }) => ({
        url: `/email/messages/${id}/reply`,
        method: "POST",
        data,
      }),
      invalidatesTags: (result, error, { conversationId, data }) => {
        const tags: any[] = [
          { type: "Conversation", id: conversationId }
        ];
        if (data?.followUpReminder) {
          tags.push("Reminder");
        }
        return tags;
      },
    }),

    forwardEmail: builder.mutation({
      query: ({ id, data }: { id: string; conversationId: string; data: any }) => ({
        url: `/email/messages/${id}/forward`,
        method: "POST",
        data,
      }),
      invalidatesTags: (result, error, { conversationId }) => [
        { type: "Conversation", id: conversationId }
      ],
    }),

    setFollowUpReminder: builder.mutation({
      query: (arg: { id: string; conversationId?: string; data: any }) => ({
        url: `/email/messages/${arg.id}/followup-reminder`,
        method: "POST",
        data: arg.data,
      }),
      invalidatesTags: (result, error, { conversationId }) => {
        const tags: any[] = ["Reminder"];
        const finalConversationId = conversationId || result?.conversationId || result?.data?.conversationId;
        if (finalConversationId) {
          tags.push({ type: "Conversation" as const, id: String(finalConversationId) });
        }
        return tags;
      },
    }),

    markEmailAsRead: builder.mutation({
      query: (id: string) => ({
        url: `/email/messages/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: [],
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        updateMarkEmailAsReadCache(dispatch, getState() as RootState, id);
        updateMessageInConversationCache(dispatch, { id, isRead: true });
        try { await queryFulfilled; } catch { /* rollback logic if needed */ }
      },
    }),

    markAsUnread: builder.mutation({
      query: (id: string) => ({
        url: `/email/messages/${id}/unread`,
        method: "PATCH",
      }),
      invalidatesTags: [],
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        updateMarkEmailAsUnreadCache(dispatch, getState() as RootState, id);
        updateMessageInConversationCache(dispatch, { id, isRead: false });
        try { await queryFulfilled; } catch { /* rollback logic if needed */ }
      },
    }),

    markMultipleEmailsAsRead: builder.mutation({
      query: (data: { messageIds: string[] }) => ({
        url: "/email/messages/mark-read",
        method: "POST",
        data,
      }),
      invalidatesTags: [],
      async onQueryStarted({ messageIds }, { dispatch, getState, queryFulfilled }) {
        messageIds.forEach(id => {
          updateMarkEmailAsReadCache(dispatch, getState() as RootState, id);
          updateMessageInConversationCache(dispatch, { id, isRead: true });
        });
        try { await queryFulfilled; } catch { /* rollback if needed */ }
      },
    }),

    markMultipleAsUnread: builder.mutation({
      query: (data: { messageIds: string[] }) => ({
        url: "/email/messages/mark-unread",
        method: "POST",
        data,
      }),
      invalidatesTags: [],
      async onQueryStarted({ messageIds }, { dispatch, getState, queryFulfilled }) {
        messageIds.forEach(id => {
          updateMarkEmailAsUnreadCache(dispatch, getState() as RootState, id);
          updateMessageInConversationCache(dispatch, { id, isRead: false });
        });
        try { await queryFulfilled; } catch { /* rollback if needed */ }
      },
    }),

    emailUnreadCount: builder.query({
      query: () => ({
        url: "/email/unread-count",
        method: "GET",
      }),
      transformResponse: (response: any) => {
        // Extract the nested data object from the API response
        return response.data || response;
      },
      providesTags: ["EmailUnreadCount"],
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
  useEmailUnreadCountQuery,
} = emailApi;
