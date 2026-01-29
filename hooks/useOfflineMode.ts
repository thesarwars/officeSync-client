'use client';

import { useEffect } from 'react';
import { Socket } from 'socket.io-client';

/**
 * Hook to handle browser online/offline events
 * Automatically reconnects socket when browser comes online
 */
export function useOfflineMode(socket: Socket | null) {

  useEffect(() => {
    const handleOnline = () => {
      console.log('Browser came online, reconnecting socket...');
      if (socket && !socket.connected) {
        socket.connect();
      }
    };

    const handleOffline = () => {
      console.log('Browser went offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [socket]);
}
