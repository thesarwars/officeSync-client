'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { notificationApi } from '@/lib/api/notificationApi';
// import { baseApi } from '@/lib/api/baseApi';
import { Notification } from '@/types/socket-types';
import { playNotificationSound } from '@/lib/utils/soundUtils';

export function NotificationListener() {
  const { socket, isConnected } = useSocketContext();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Listen for new notifications
    socket.on('notification:new', (notification: Notification) => {
      console.log('[RT Debug] Received notification event:', notification);
      
      // Play sound
      playNotificationSound();

      // Show toast notification
      // We skip reminders and emails because they are handled by their own listeners
      const skipToastTypes = ['reminder', 'email_new', 'email_reply'];
      if (notification?.payload?.message && !skipToastTypes.includes(notification.type)) {
        toast.info(notification.payload.message);
      }

      // SMART INVALIDATION: Refresh relevant data based on notification type
      // const { type, payload } = notification;

      // if (type && type.startsWith('project')) {
      //   console.log('RT Sync: Project update detected, refreshing project cache');
      //   dispatch(baseApi.util.invalidateTags([
      //     { type: 'Project', id: payload?.projectId },
      //     'Project'
      //   ]));
      // } 
      
      // if (type && type.startsWith('task')) {
      //   console.log('RT Sync: Task update detected, refreshing task cache');
      //   dispatch(baseApi.util.invalidateTags([
      //     { type: 'Task', id: payload?.taskId },
      //     'Task'
      //   ]));
      // }

      // Always invalidate notification list
      dispatch(notificationApi.util.invalidateTags(['Notification']));
    });

    // Listen for notification marked as read
    socket.on('notification:read', (data: { notificationId: string }) => {
      console.log('Notification marked as read:', data.notificationId);
      
      // Invalidate notification cache
      dispatch(notificationApi.util.invalidateTags(['Notification']));
    });

    // Listen for all notifications marked as read
    socket.on('notification:all-read', (data: { timestamp: string }) => {
      console.log('All notifications marked as read:', data.timestamp);
      
      // Invalidate notification cache
      dispatch(notificationApi.util.invalidateTags(['Notification']));
    });

    // Cleanup
    return () => {
      socket.off('notification:new');
      socket.off('notification:read');
      socket.off('notification:all-read');
    };
  }, [socket, isConnected, dispatch]);

  return null; // This is a listener component, no UI
}
