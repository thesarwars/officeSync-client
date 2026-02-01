/* eslint-disable @typescript-eslint/no-explicit-any */
import { INotification, INotificationQueryParams, INotificationResponse } from "@/types/notificationTypes";
import { baseApi } from "./baseApi";

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<INotificationResponse, INotificationQueryParams | void>({
      query: (params) => ({
        url: "/notifications",
        method: "GET",
        params: params || {},
      }),
      transformResponse: (response: { data: INotificationResponse }) => response.data,
      providesTags: ["Notification"],
    }),

    getUnreadNotifications: builder.query<INotification[], void>({
      query: () => ({
        url: "/notifications/unread",
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Notification"],
    }),

    getNewNotifications: builder.query<INotification[], { since?: string } | void>({
      query: (params) => ({
        url: "/notifications/new",
        method: "GET",
        params: params || {},
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Notification"],
    }),

    getUnreadCount: builder.query<{ count: number }, void>({
      query: () => ({
        url: "/notifications/unread/count",
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Notification"],
    }),

    markNotificationAsRead: builder.mutation<void, string | number>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: "POST",
      }),
      invalidatesTags: ["Notification"],
    }),

    markMultipleNotificationsAsRead: builder.mutation<void, { ids: (string | number)[] }>({
      query: (data) => ({
        url: "/notifications/mark-read",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Notification"],
    }),

    markAllAsRead: builder.mutation<void, void>({
      query: () => ({
        url: "/notifications/mark-read-all",
        method: "POST",
      }),
      invalidatesTags: ["Notification"],
    }),

    deleteNotification: builder.mutation<void, string | number>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Notification"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadNotificationsQuery,
  useGetNewNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkMultipleNotificationsAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
} = notificationApi;
