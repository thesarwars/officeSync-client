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
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        try {
          const { updateNotificationInCache, updateUnreadCountInCache } = await import("../utils/RtkQueryNotificationCacheUpdate");
          updateNotificationInCache(dispatch, getState() as any, id, { readAt: new Date().toISOString() });
          updateUnreadCountInCache(dispatch, getState() as any, 'decrement');
          await queryFulfilled;
        } catch {}
      },
    }),
    markMultipleNotificationsAsRead: builder.mutation<void, { ids: (string | number)[] }>({
      query: (data) => ({
        url: "/notifications/mark-read",
        method: "POST",
        data,
      }),
      async onQueryStarted({ ids }, { dispatch, getState, queryFulfilled }) {
        try {
          const { updateNotificationInCache, updateUnreadCountInCache } = await import("../utils/RtkQueryNotificationCacheUpdate");
          ids.forEach(id => {
            updateNotificationInCache(dispatch, getState() as any, id, { readAt: new Date().toISOString() });
          });
          updateUnreadCountInCache(dispatch, getState() as any, (prev: any) => Math.max(0, (prev?.count || 0) - ids.length));
          await queryFulfilled;
        } catch {}
      },
    }),
    markAllAsRead: builder.mutation<void, void>({
      query: () => ({
        url: "/notifications/mark-read-all",
        method: "POST",
      }),
      async onQueryStarted(_, { dispatch, getState, queryFulfilled }) {
        try {
          const { markAllNotificationsReadInCache } = await import("../utils/RtkQueryNotificationCacheUpdate");
          markAllNotificationsReadInCache(dispatch, getState() as any);
          await queryFulfilled;
        } catch {}
      },
    }),
    deleteNotification: builder.mutation<void, string | number>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: "DELETE",
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(notificationApi.util.invalidateTags(["Notification"]));
        } catch {}
      },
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
