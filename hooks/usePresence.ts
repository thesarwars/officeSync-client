'use client';

import { useEffect, useState } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { PresenceData } from '@/types/socket-types';

export function usePresence() {
  const { socket, isConnected } = useSocketContext();
  const [onlineUsers, setOnlineUsers] = useState<Map<string, PresenceData>>(new Map());

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Get initial online users
    socket.emit('presence:get-online-users', (response: { onlineUsers: string[] }) => {
      console.log('Online users:', response.onlineUsers);
      // Note: This returns user IDs only. Fetch full user details from API if needed.
    });

    // Listen for user coming online
    socket.on('presence:online', (data: PresenceData) => {
      setOnlineUsers((prev) => {
        const updated = new Map(prev);
        updated.set(data.userId, data);
        return updated;
      });
    });

    // Listen for user going offline
    socket.on('presence:offline', (data: PresenceData) => {
      setOnlineUsers((prev) => {
        const updated = new Map(prev);
        updated.set(data.userId, { ...data, status: 'offline' });
        return updated;
      });
    });

    // Listen for status changes
    socket.on('presence:status', (data: PresenceData) => {
      setOnlineUsers((prev) => {
        const updated = new Map(prev);
        updated.set(data.userId, data);
        return updated;
      });
    });

    // Send heartbeat every 30 seconds
    const heartbeatInterval = setInterval(() => {
      socket.emit('heartbeat');
    }, 30000);

    // Cleanup
    return () => {
      socket.off('presence:online');
      socket.off('presence:offline');
      socket.off('presence:status');
      clearInterval(heartbeatInterval);
    };
  }, [socket, isConnected]);

  // Update own status
  const updateStatus = (status: 'online' | 'away' | 'busy') => {
    if (socket && isConnected) {
      socket.emit('presence:update-status', { status });
    }
  };

  return {
    onlineUsers,
    updateStatus,
    isUserOnline: (userId: string) => onlineUsers.get(userId)?.status === 'online',
  };
}
