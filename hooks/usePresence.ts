import { useMemo } from 'react';
import { usePresenceContext } from '@/providers/presence-provider';

export function usePresence() {
  const { onlineUsers, updateStatus, isUserOnline } = usePresenceContext();

  return useMemo(() => ({
    onlineUsers,
    updateStatus,
    isUserOnline,
  }), [onlineUsers, updateStatus, isUserOnline]);
}
