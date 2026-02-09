'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { useTokenManagement } from '@/hooks/useTokenManagement';
import { useOfflineMode } from '@/hooks/useOfflineMode';
import { SocketContextValue } from '@/types/socket-types';

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const socketData = useSocket();
  
  // Best practices hooks - pass socket directly to avoid circular dependency
  useTokenManagement(socketData.socket);
  useOfflineMode(socketData.socket);

  return (
    <SocketContext.Provider value={socketData}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocketContext() {
  const context = useContext(SocketContext);
  
  if (!context) {
    throw new Error('useSocketContext must be used within SocketProvider');
  }
  
  return context;
}
