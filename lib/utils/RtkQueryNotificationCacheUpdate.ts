/* eslint-disable @typescript-eslint/no-explicit-any */
import { AppDispatch, RootState } from "../store";
import { notificationApi } from "../api/notificationApi";
import { INotification } from "@/types/notificationTypes";

/**
 * Manually adds a new notification to the cache (Page 1).
 */
export const addNotificationToCache = (
  dispatch: AppDispatch,
  state: RootState,
  newNotification: INotification
) => {
  const queries = state.baseApi.queries;
  const endpointName = "getNotifications";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      // Only prepend to Page 1
      if (originalArgs?.page === 1) {
        dispatch(
          notificationApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            if (!draft || !Array.isArray(draft.items)) return;

            // Check if already exists (avoid duplicates from socket + refetch)
            const exists = draft.items.some((item: any) => String(item.id) === String(newNotification.id));
            if (!exists) {
              draft.items.unshift(newNotification);
              
              // Update meta totals if they exist
              if (draft.meta) {
                  if (typeof draft.meta.total === 'number') draft.meta.total += 1;
              }
            }
          })
        );
      }
    }
  });

  // Also update unread count if applicable
  if (!newNotification.readAt) {
      updateUnreadCountInCache(dispatch, state, 'increment');
  }
};

/**
 * Manually updates a notification in the cache (e.g., mark as read).
 */
export const updateNotificationInCache = (
  dispatch: AppDispatch,
  state: RootState,
  notificationId: string | number,
  updatedData: Partial<INotification>
) => {
  const queries = state.baseApi.queries;
  
  // 1. Update in getNotifications lists
  const listEndpoint = "getNotifications";
  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${listEndpoint}(`)) {
      const originalArgs = queries[key]?.originalArgs;
      dispatch(
        notificationApi.util.updateQueryData(listEndpoint, originalArgs, (draft: any) => {
          if (!draft || !Array.isArray(draft.items)) return;
          const item = draft.items.find((n: any) => String(n.id) === String(notificationId));
          if (item) {
            Object.assign(item, updatedData);
          }
        })
      );
    }
  });

  // 2. Update in getUnreadNotifications if it exists
  dispatch(
    notificationApi.util.updateQueryData("getUnreadNotifications" as any, undefined, (draft: any) => {
      if (Array.isArray(draft)) {
        // If marking as read, we might want to remove it from this specific list
        if (updatedData.readAt) {
           const index = draft.findIndex((n: any) => String(n.id) === String(notificationId));
           if (index !== -1) draft.splice(index, 1);
        } else {
            const item = draft.find((n: any) => String(n.id) === String(notificationId));
            if (item) Object.assign(item, updatedData);
        }
      }
    })
  );
};

/**
 * Manually marks all notifications as read in the cache.
 */
export const markAllNotificationsReadInCache = (
  dispatch: AppDispatch,
  state: RootState
) => {
  const queries = state.baseApi.queries;
  const now = new Date().toISOString();

  // 1. Update all getNotifications lists
  const listEndpoint = "getNotifications";
  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${listEndpoint}(`)) {
      const originalArgs = queries[key]?.originalArgs;
      dispatch(
        notificationApi.util.updateQueryData(listEndpoint, originalArgs, (draft: any) => {
          if (!draft || !Array.isArray(draft.items)) return;
          draft.items.forEach((item: any) => {
            if (!item.readAt) item.readAt = now;
          });
        })
      );
    }
  });

  // 2. Clear getUnreadNotifications
  dispatch(
    notificationApi.util.updateQueryData("getUnreadNotifications" as any, undefined, (draft: any) => {
      if (Array.isArray(draft)) {
        return [];
      }
    })
  );

  // 3. Reset unread count
  updateUnreadCountInCache(dispatch, state, 0);
};

/**
 * Manually updates the unread count in the cache.
 */
export const updateUnreadCountInCache = (
  dispatch: AppDispatch,
  state: RootState,
  action: 'increment' | 'decrement' | number | ((prev: { count: number }) => number)
) => {
    dispatch(
        notificationApi.util.updateQueryData("getUnreadCount" as any, undefined, (draft: any) => {
            if (draft && typeof draft.count === 'number') {
                if (action === 'increment') draft.count += 1;
                else if (action === 'decrement') draft.count = Math.max(0, draft.count - 1);
                else if (typeof action === 'function') draft.count = action(draft);
                else draft.count = action;
            }
        })
    );
};
