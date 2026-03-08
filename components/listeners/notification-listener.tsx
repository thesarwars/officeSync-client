'use client';

import { useEffect, useRef } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { notificationApi } from '@/lib/api/notificationApi';
import { bumpNotificationVersion } from '@/lib/slice/notificationVersionSlice';
import type { Notification } from '@/types/socket-types';
import { playNotificationSound } from '@/lib/utils/soundUtils';
import { chatApi } from '@/lib/api/chatApi';
import { NotificationPermissionModal } from '../modules/dashboard/notifications/NotificationPermissionModal';

export function NotificationListener() {
  const { socket, isConnected } = useSocketContext();
  const dispatch = useDispatch();
  
  // Toast deduplication: Track recently shown messages
  const recentToasts = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Listen for new notifications
    socket.on('notification:new', (notification: Notification) => {
      
      // Play sound
      playNotificationSound();

      // Native Browser Notification Logic
      if (
        typeof window !== 'undefined' && 
        'Notification' in window && 
        Notification.permission === 'granted' && 
        document.visibilityState !== 'visible'
      ) {
        const message = notification.payload?.message || notification.payload?.preview || 'New update in OfficeSync';
        const title = notification.payload?.chatName || 'OfficeSync';
        
        const nativeNotification = new window.Notification(title, {
          body: message,
          icon: '/assets/dashboard-svg/sm-brand-logo.svg',
          badge: '/assets/dashboard-svg/sm-brand-logo.svg',
          tag: notification.id?.toString() || 'officesync-notification',
          requireInteraction: false,
        });

        nativeNotification.onclick = function() {
          window.focus();
          nativeNotification.close();
        };
      }

      // Show toast notification
      // We skip reminders and emails because they are handled by their own listeners
      const skipToastTypes = ['reminder', 'email_new', 'email_reply'];
      if (notification?.payload?.message && !skipToastTypes.includes(notification.type)) {
        // Deduplication: Check if we've shown this exact message recently (within 2 seconds)
        const message = notification.payload.message;
        const now = Date.now();
        const lastShown = recentToasts.current.get(message);
        
        if (!lastShown || now - lastShown > 2000) {
          toast.info(message);
          recentToasts.current.set(message, now);
          
          // Cleanup old entries (older than 5 seconds)
          for (const [msg, timestamp] of recentToasts.current.entries()) {
            if (now - timestamp > 5000) {
              recentToasts.current.delete(msg);
            }
          }
        }
      }

      // SMART INVALIDATION: Refresh relevant data based on notification type
      const { type } = notification;

      // Deduplication: Chat synchronization is handled by ChatListener via chat events.
      // NotificationListener only handles global UI alerts (toasts/sounds).
      if (type === 'chat_message') {
        console.log('chat message payload from notification listener', notification.payload);
        const chatName = notification.payload?.chatName || 'New Message';
        const preview = notification.payload?.preview || 'You received a new message';
        const chatId = notification.payload?.chatId;

        toast.info(`${chatName}: ${preview}`);
        
        if (chatId) {
          dispatch(chatApi.util.invalidateTags([
            { type: 'ChatMessages', id: chatId }
          ]));
        } else {
          // No generic Chat invalidation here to prevent list refreshes
        }
      }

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

      // Always invalidate notification list AND bump version so
      // NotificationPageComponent resets to page=1 to show the new notification.
      dispatch(bumpNotificationVersion());
      dispatch(notificationApi.util.invalidateTags(['Notification']));
    });

    // Listen for notification marked as read
    socket.on('notification:read', () => {
      
      // Invalidate notification cache
      dispatch(notificationApi.util.invalidateTags(['Notification']));
    });

    // Listen for all notifications marked as read
    socket.on('notification:all-read', () => {
      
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

  return <NotificationPermissionModal />;
}
