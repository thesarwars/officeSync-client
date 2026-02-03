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
      query: (params: { page?: number; limit?: number; search?: string }) => ({
        url: "/chats",
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => {
        return response.data || response;
      },
      providesTags: ["Chat"],
    }),

    getOrCreateDirectChat: builder.mutation({
      query: (participantId: string) => ({
        url: `/chats/direct/${participantId}`,
        method: "POST",
      }),
      invalidatesTags: ["Chat"],
    }),

    getChatById: builder.query({
      query: (id: string) => ({
        url: `/chats/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => {
        return response.data || response;
      },
      providesTags: ["Chat"],
    }),

    updateChat: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/chats/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Chat"],
    }),

    deleteChat: builder.mutation({
      query: (id: string) => ({
        url: `/chats/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Chat"],
    }),

    getChatMessages: builder.query({
      query: ({ id, params }: { id: string; params?: { page?: number; limit?: number } }) => ({
        url: `/chats/${id}/messages`,
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => {
        return response.data || response;
      },
      providesTags: ["Chat"],
    }),

    addParticipants: builder.mutation({
      query: ({ id, data }: { id: string; data: { participantIds: string[] } }) => ({
        url: `/chats/${id}/participants`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Chat"],
    }),

    removeParticipant: builder.mutation({
      query: ({ id, userId }: { id: string; userId: string }) => ({
        url: `/chats/${id}/participants/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Chat"],
    }),

    markAllMessagesAsRead: builder.mutation({
      query: (id: string) => ({
        url: `/chats/${id}/read-all`,
        method: "POST",
      }),
      invalidatesTags: ["Chat"],
    }),

    editMessage: builder.mutation({
      query: ({ chatId, messageId, data }: { chatId: string; messageId: string; data: any }) => ({
        url: `/chats/${chatId}/messages/${messageId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Chat"],
    }),

    deleteMessage: builder.mutation({
      query: ({ chatId, messageId }: { chatId: string; messageId: string }) => ({
        url: `/chats/${chatId}/messages/${messageId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Chat"],
    }),
  }),
});

export const {
  useCreateChatMutation,
  useGetChatsQuery,
  useGetOrCreateDirectChatMutation,
  useGetChatByIdQuery,
  useUpdateChatMutation,
  useDeleteChatMutation,
  useGetChatMessagesQuery,
  useAddParticipantsMutation,
  useRemoveParticipantMutation,
  useMarkAllMessagesAsReadMutation,
  useEditMessageMutation,
  useDeleteMessageMutation,
} = chatApi;
