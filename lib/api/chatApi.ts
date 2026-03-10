/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

export const chatApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createChat: builder.mutation({
      query: (data) => ({
        url: "/chats",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Chat"],
    }),

    getChats: builder.query({
      query: (params: { page?: number; limit?: number; search?: string } = {}) => ({
        url: "/chats",
        method: "GET",
        params: { limit: 20, ...params },
      }),
      transformResponse: (response: any) => {
        return response.data || response;
      },
      providesTags: (result) => {
        const chats = result?.chats || (Array.isArray(result) ? result : []);
        return [
          ...chats.map(({ id }: { id: string }) => ({ type: "Chat" as const, id })),
          "Chat",
          "ChatList"
        ];
      },
    }),

    CreateDirectChat: builder.mutation({
      query: (participantId: string) => ({
        url: `/chats/direct/${participantId}`,
        method: "POST",
      }),
      invalidatesTags: ["ChatList"],
    }),

    getChatById: builder.query({
      query: (id: string) => ({
        url: `/chats/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => {
        return response.data || response;
      },
      providesTags: (_result, _error, id) => [{ type: "Chat", id }],
    }),

    updateChat: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/chats/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Chat", id }],
    }),

    leaveChat: builder.mutation({
      query: (id: string) => ({
        url: `/chats/${id}/leave`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [{ type: "Chat", id }, "ChatList"],
    }),

    getChatMessages: builder.query({
      query: ({ id, params = {} }: { id: string; params?: { page?: number; limit?: number } }) => ({
        url: `/chats/${id}/messages`,
        method: "GET",
        params: { limit: 40, ...params },
      }),
      // SSOT Optimization: Exclude page from cache key so all pages merge into one entry
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        return `${endpointName}-${queryArgs.id}`;
      },
      // Merge strategy for infinite scroll (Facebook style)
      merge: (currentCache, newItems, { arg }) => {
        const page = arg.params?.page ?? 1;
        if (page === 1) return newItems;

        const currentMessages = currentCache.messages || currentCache.data || [];
        const newMessages = newItems.messages || newItems.data || [];
        
        // Use a Map for O(1) deduplication during merge
        const messageMap = new Map();
        [...currentMessages, ...newMessages].forEach(m => {
          if (m?.id) messageMap.set(m.id, { ...(messageMap.get(m.id) || {}), ...m });
        });

        const mergedMessages = Array.from(messageMap.values()).sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

        return {
          ...newItems,
          messages: mergedMessages,
          data: mergedMessages // for compatibility
        };
      },
      // Force refetch when page changes
      forceRefetch: ({ currentArg, previousArg }) => {
        return currentArg?.params?.page !== previousArg?.params?.page || currentArg?.id !== previousArg?.id;
      },
      transformResponse: (response: any) => {
        return response.data || response;
      },
      providesTags: (_result, _error, { id }) => [{ type: "ChatMessages", id }],
    }),

    addParticipants: builder.mutation({
      query: ({ id, data }: { id: string; data: { participantIds: string[] } }) => ({
        url: `/chats/${id}/participants`,
        method: "POST",
        data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Chat", id }],
    }),

    removeParticipant: builder.mutation({
      query: ({ id, userId }: { id: string; userId: string }) => ({
        url: `/chats/${id}/participants/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Chat", id }],
    }),

    markAllMessagesAsRead: builder.mutation({
      query: (id: string) => ({
        url: `/chats/${id}/read-all`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Chat", id },
        "UnreadCount"
      ],
    }),

    editMessage: builder.mutation({
      query: ({ chatId, messageId, data }: { chatId: string; messageId: string; data: any }) => ({
        url: `/chats/${chatId}/messages/${messageId}`,
        method: "PATCH",
        data,
      }),
      async onQueryStarted({ chatId, messageId, data }, { dispatch, queryFulfilled }) {
        // Optimistic update
        const patchResult = dispatch(
          chatApi.util.updateQueryData('getChatMessages', { id: chatId } as any, (draft: any) => {
            const messages = draft.messages || draft.data || [];
            const msg = messages.find((m: any) => m.id === messageId);
            if (msg) {
              msg.body = data.body;
              if (data.attachments) msg.attachments = data.attachments;
              msg.isEdited = true;
              msg.updatedAt = new Date().toISOString();
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
      invalidatesTags: (_result, _error, { chatId }) => [
        { type: "Chat", id: chatId }
      ],
    }),

    deleteMessage: builder.mutation({
      query: ({ chatId, messageId }: { chatId: string; messageId: string }) => ({
        url: `/chats/${chatId}/messages/${messageId}`,
        method: "DELETE",
      }),
      async onQueryStarted({ chatId, messageId }, { dispatch, queryFulfilled }) {
        // Optimistic delete (soft removal from cache)
        const patchResult = dispatch(
          chatApi.util.updateQueryData('getChatMessages', { id: chatId } as any, (draft: any) => {
            const messages = draft.messages || draft.data || [];
            const index = messages.findIndex((m: any) => m.id === messageId);
            if (index !== -1) messages.splice(index, 1);
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
      invalidatesTags: (_result, _error, { chatId }) => [
        { type: "Chat", id: chatId },
        "UnreadCount"
      ],
    }),

    getTotalUnreadCount: builder.query<{ totalUnreadCount: number }, void>({
      query: () => ({
        url: "/chats/unread-count",
        method: "GET",
      }),
      transformResponse: (response: any) => {
        return response.data || response;
      },
      providesTags: ["UnreadCount"],
    }),
  }),
});

export const {
  useCreateChatMutation,
  useGetChatsQuery,
  useCreateDirectChatMutation,
  useGetChatByIdQuery,
  useUpdateChatMutation,
  useLeaveChatMutation,
  useGetChatMessagesQuery,
  useAddParticipantsMutation,
  useRemoveParticipantMutation,
  useMarkAllMessagesAsReadMutation,
  useEditMessageMutation,
  useDeleteMessageMutation,
  useGetTotalUnreadCountQuery,
  useLazyGetChatByIdQuery,
} = chatApi;
