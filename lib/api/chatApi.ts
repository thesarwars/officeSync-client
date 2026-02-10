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
      invalidatesTags: ["Chat", "UnreadCount", "ChatList"],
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
      invalidatesTags: (_result, _error, { id }) => [{ type: "Chat", id }, "Chat", "UnreadCount", "ChatList"],
    }),

    leaveChat: builder.mutation({
      query: (id: string) => ({
        url: `/chats/${id}/leave`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [{ type: "Chat", id }, "Chat", "UnreadCount", "ChatList"],
    }),

    getChatMessages: builder.query({
      query: ({ id, params = {} }: { id: string; params?: { page?: number; limit?: number } }) => ({
        url: `/chats/${id}/messages`,
        method: "GET",
        params: { limit: 20, ...params },
      }),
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
      invalidatesTags: (_result, _error, { id }) => [{ type: "Chat", id }, "Chat", "UnreadCount", "ChatList"],
    }),

    removeParticipant: builder.mutation({
      query: ({ id, userId }: { id: string; userId: string }) => ({
        url: `/chats/${id}/participants/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Chat", id }, "Chat", "UnreadCount", "ChatList"],
    }),

    markAllMessagesAsRead: builder.mutation({
      query: (id: string) => ({
        url: `/chats/${id}/read-all`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Chat", id }, 
        "Chat", 
        "ChatList", 
        "UnreadCount"
      ],
    }),

    editMessage: builder.mutation({
      query: ({ chatId, messageId, data }: { chatId: string; messageId: string; data: any }) => ({
        url: `/chats/${chatId}/messages/${messageId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: (_result, _error, { chatId }) => [
        { type: "Chat", id: chatId }, 
        "Chat", 
        "ChatList",
        "UnreadCount",
        { type: "ChatMessages", id: chatId }
      ],
    }),

    deleteMessage: builder.mutation({
      query: ({ chatId, messageId }: { chatId: string; messageId: string }) => ({
        url: `/chats/${chatId}/messages/${messageId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { chatId }) => [
        { type: "Chat", id: chatId }, 
        "Chat", 
        "ChatList",
        "UnreadCount",
        { type: "ChatMessages", id: chatId }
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
} = chatApi;
