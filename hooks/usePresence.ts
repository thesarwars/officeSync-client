'use client';

import { usePresenceContext } from '@/providers/presence-provider';

export function usePresence() {
  const { onlineUsers, updateStatus, isUserOnline } = usePresenceContext();

  return {
    onlineUsers,
    updateStatus,
    isUserOnline,
  };
}
