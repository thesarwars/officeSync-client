'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback, useMemo } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { PresenceData } from '@/types/socket-types';

interface PresenceContextValue {
  onlineUsers: Map<string, PresenceData>;
  updateStatus: (status: 'online' | 'away' | 'busy') => void;
  isUserOnline: (userId: string) => boolean;
}

const PresenceContext = createContext<PresenceContextValue | null>(null);

export function PresenceProvider({ children }: { children: ReactNode }) {
  const { socket, isConnected } = useSocketContext();
  const [onlineUsers, setOnlineUsers] = useState<Map<string, PresenceData>>(new Map());

  useEffect(() => {
    // console.log('[PresenceProvider] Socket changed:', { hasSocket: !!socket, isConnected });
    if (!socket || !isConnected) return;

    // console.log('[PresenceProvider] Fetching initial online users...');
    // Get initial online users
    socket.emit('presence:get-online-users', (response: { onlineUsers: string[] }) => {
      // console.log('[PresenceProvider] Received initial online users:', response.onlineUsers);
      setOnlineUsers((prev) => {
        const next = new Map(prev);
        response.onlineUsers.forEach((userId) => {
          if (!next.has(userId)) {
            next.set(userId, { userId, status: 'online', lastSeen: new Date().toISOString() });
          }
        });
        return next;
      });
    });

    // Listen for user coming online
    socket.on('presence:online', (data: PresenceData) => {
      // console.log('[Presence] User online:', data.userId);
      setOnlineUsers((prev) => {
        const updated = new Map(prev);
        updated.set(data.userId, data);
        return updated;
      });
    });

    // Listen for user going offline
    socket.on('presence:offline', (data: PresenceData) => {
      // console.log('[Presence] User offline:', data.userId);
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

    // Global Heartbeat - keeps the user active while navigating any page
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

  const updateStatus = useCallback((status: 'online' | 'away' | 'busy') => {
    if (socket && isConnected) {
      socket.emit('presence:update-status', { status });
    }
  }, [socket, isConnected]);

  const isUserOnline = useCallback((userId: string) => {
    return onlineUsers.get(userId)?.status === 'online';
  }, [onlineUsers]);

  const value = useMemo(() => ({
    onlineUsers,
    updateStatus,
    isUserOnline,
  }), [onlineUsers, updateStatus, isUserOnline]);

  return (
    <PresenceContext.Provider value={value}>
      {children}
    </PresenceContext.Provider>
  );
}

export function usePresenceContext() {
  const context = useContext(PresenceContext);
  if (!context) {
    throw new Error('usePresenceContext must be used within PresenceProvider');
  }
  return context;
}
