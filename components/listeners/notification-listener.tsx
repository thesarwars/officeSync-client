/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useRef } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { store } from '@/lib/store';
import { addNotificationToCache, updateNotificationInCache, markAllNotificationsReadInCache, updateUnreadCountInCache } from '@/lib/utils/RtkQueryNotificationCacheUpdate';
import type { Notification } from '@/types/socket-types';
import { playNotificationSound } from '@/lib/utils/soundUtils';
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

      // SMART MANUAL CACHE UPDATE: Instead of broad invalidation
      addNotificationToCache(dispatch, store.getState(), notification as any);
    });

    // Listen for notification marked as read
    socket.on('notification:read', (data: { id: string | number }) => {
      if (data?.id) {
          updateNotificationInCache(dispatch, store.getState(), data.id, { readAt: new Date().toISOString() });
          updateUnreadCountInCache(dispatch, store.getState(), 'decrement');
      }
    });

    // Listen for all notifications marked as read
    socket.on('notification:all-read', () => {
      markAllNotificationsReadInCache(dispatch, store.getState());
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
