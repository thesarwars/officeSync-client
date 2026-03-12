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
      invalidatesTags: ["Reminder"],
    }),

    updateReminder: builder.mutation<IReminder, { id: string; data: IReminderRequest }>({
      query: ({ id, data }) => ({
        url: `/reminders/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: (result, error, { id }) => ["Reminder", { type: "Reminder" as const, id }],
    }),

    deleteReminder: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/reminders/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Reminder"],
    }),

    cancelReminder: builder.mutation<IReminder, string>({
      query: (id) => ({
        url: `/reminders/${id}/cancel`,
        method: "POST",
      }),
      invalidatesTags: (result) => [
        "Reminder",
        { type: "Conversation" as const, id: result?.conversationId },
      ],
    }),

    completeReminder: builder.mutation<IReminder, { id: string; data?: { note?: string } }>({
      query: ({ id, data }) => ({
        url: `/reminders/${id}/complete`,
        method: "POST",
        data,
      }),
      invalidatesTags: (result) => [
        "Reminder",
        { type: "Reminder" as const, id: result?.id },
        { type: "Conversation" as const, id: result?.conversationId },
      ],
    }),

    skipReminder: builder.mutation<IReminder, string>({
      query: (id) => ({
        url: `/reminders/${id}/skip`,
        method: "POST",
      }),
      invalidatesTags: (result) => [
        "Reminder",
        { type: "Reminder" as const, id: result?.id },
        { type: "Conversation" as const, id: result?.conversationId },
      ],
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
