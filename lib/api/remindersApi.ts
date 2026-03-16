/* eslint-disable @typescript-eslint/no-explicit-any */
import { ICreateReminderRequest, IReminder, IReminderRequest, ReminderStatus, ReminderType } from "@/types/reminderTypes";
import { baseApi } from "./baseApi";

export const remindersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReminders: builder.query<IReminder[], { status?: ReminderStatus; type?: ReminderType } | void>({
      query: (params) => ({
        url: "/reminders",
        method: "GET",
        params: params || {},
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Reminder"],
    }),

    getReminderById: builder.query<IReminder, string>({
      query: (id) => ({
        url: `/reminders/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: (result, error, id) => [{ type: "Reminder", id }],
    }),

    createReminder: builder.mutation<IReminder, ICreateReminderRequest>({
      query: (data) => ({
        url: "/reminders",
        method: "POST",
        data,
      }),
      transformResponse: (response: any) => response.data || response,
      async onQueryStarted(_, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: reminder } = await queryFulfilled;
          const { addReminderToCache } = await import("../utils/RtkQueryReminderCacheUpdate");
          addReminderToCache(dispatch, getState() as any, reminder);
        } catch {}
      },
    }),

    updateReminder: builder.mutation<IReminder, { id: string; data: IReminderRequest }>({
      query: ({ id, data }) => ({
        url: `/reminders/${id}`,
        method: "PATCH",
        data,
      }),
      transformResponse: (response: any) => response.data || response,
      invalidatesTags: (result) => {
        const tags: any[] = ["Reminder"];
        if (result?.conversationId) {
          tags.push({ type: "Conversation", id: result.conversationId });
        }
        return tags;
      },
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: reminder } = await queryFulfilled;
          const { updateReminderInCache } = await import("../utils/RtkQueryReminderCacheUpdate");
          updateReminderInCache(dispatch, getState() as any, id, reminder);
        } catch {}
      },
    }),

    deleteReminder: builder.mutation<{ success: boolean }, { id: string; conversationId?: string }>({
      query: ({ id }) => ({
        url: `/reminders/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { conversationId }) => {
        const tags: any[] = ["Reminder"];
        if (conversationId) {
          tags.push({ type: "Conversation", id: conversationId });
        } else {
          tags.push("Conversation");
        }
        return tags;
      },
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        try {
          await queryFulfilled;
          const { removeReminderFromCache } = await import("../utils/RtkQueryReminderCacheUpdate");
          removeReminderFromCache(dispatch, getState() as any, id);
        } catch {}
      },
    }),

    cancelReminder: builder.mutation<IReminder, { id: string; conversationId?: string }>({
      query: ({ id }) => ({
        url: `/reminders/${id}/cancel`,
        method: "POST",
      }),
      transformResponse: (response: any) => response.data || response,
      invalidatesTags: (result, error, { conversationId }) => {
        const tags: any[] = ["Reminder"];
        const finalConversationId = conversationId || result?.conversationId;
        if (finalConversationId) {
          tags.push({ type: "Conversation", id: finalConversationId });
        }
        return tags;
      },
      async onQueryStarted(_, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: reminder } = await queryFulfilled;
          const { moveReminderInCache } = await import("../utils/RtkQueryReminderCacheUpdate");
          moveReminderInCache(dispatch, getState() as any, undefined, 'canceled', reminder);
        } catch {}
      },
    }),

    completeReminder: builder.mutation<IReminder, { id: string; conversationId?: string; data?: { note?: string } }>({
      query: ({ id, data }) => ({
        url: `/reminders/${id}/complete`,
        method: "POST",
        data,
      }),
      transformResponse: (response: any) => response.data || response,
      invalidatesTags: (result, error, { conversationId }) => {
        const tags: any[] = ["Reminder"];
        const finalConversationId = conversationId || result?.conversationId;
        if (finalConversationId) {
          tags.push({ type: "Conversation", id: finalConversationId });
        }
        return tags;
      },
      async onQueryStarted(_, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: reminder } = await queryFulfilled;
          const { moveReminderInCache } = await import("../utils/RtkQueryReminderCacheUpdate");
          moveReminderInCache(dispatch, getState() as any, undefined, 'completed', reminder);
        } catch {}
      },
    }),

    skipReminder: builder.mutation<IReminder, { id: string; conversationId?: string }>({
      query: ({ id }) => ({
        url: `/reminders/${id}/skip`,
        method: "POST",
      }),
      transformResponse: (response: any) => response.data || response,
      invalidatesTags: (result, error, { conversationId }) => {
        const tags: any[] = ["Reminder"];
        const finalConversationId = conversationId || result?.conversationId;
        if (finalConversationId) {
          tags.push({ type: "Conversation", id: finalConversationId });
        }
        return tags;
      },
      async onQueryStarted(_, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: reminder } = await queryFulfilled;
          const { moveReminderInCache } = await import("../utils/RtkQueryReminderCacheUpdate");
          moveReminderInCache(dispatch, getState() as any, undefined, 'skipped', reminder);
        } catch {}
      },
    }),
  }),
});

export const {
  useGetRemindersQuery,
  useGetReminderByIdQuery,
  useCreateReminderMutation,
  useUpdateReminderMutation,
  useDeleteReminderMutation,
  useCancelReminderMutation,
  useCompleteReminderMutation,
  useSkipReminderMutation,
} = remindersApi;
