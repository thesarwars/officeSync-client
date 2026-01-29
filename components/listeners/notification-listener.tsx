'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { notificationApi } from '@/lib/api/notificationApi';
import { Notification } from '@/types/socket-types';

export function NotificationListener() {
  const { socket, isConnected } = useSocketContext();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Listen for new notifications
    socket.on('notification:new', (notification: Notification) => {
      console.log('New notification:', notification);
      
      // Show toast notification
      toast.success(notification.payload.title, {
        description: notification.payload.message,
      });

      // Invalidate notification cache to trigger refetch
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
