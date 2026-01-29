'use client';

import { useEffect, useState } from 'react';
import { useSocketContext } from '@/providers/socket-provider';

export function ConnectionStatus() {
  const { socket, isConnected, connectionError } = useSocketContext();
  const [reconnectAttempts, setReconnectAttempts] = useState(0);

  useEffect(() => {
    if (!socket) return;

    socket.on('reconnect_attempt', (attemptNumber: number) => {
      console.log('Reconnection attempt:', attemptNumber);
      setReconnectAttempts(attemptNumber);
    });

    socket.on('reconnect', (attemptNumber: number) => {
      console.log('Reconnected after', attemptNumber, 'attempts');
      setReconnectAttempts(0);
    });

    socket.on('reconnect_failed', () => {
      console.error('Reconnection failed after maximum attempts');
    });

    return () => {
      socket.off('reconnect_attempt');
      socket.off('reconnect');
      socket.off('reconnect_failed');
    };
  }, [socket]);

  useEffect(() => {
    if (connectionError) {
      console.error('WebSocket Connection Error:', connectionError);
    }
  }, [connectionError]);

  useEffect(() => {
    if (!isConnected && reconnectAttempts === 0 && !connectionError) {
      console.log('WebSocket: Connecting to real-time services...');
    }
  }, [isConnected, reconnectAttempts, connectionError]);

  return null;
}
