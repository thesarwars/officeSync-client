'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { onSocketChange, getSocket } from '@/lib/socket';
import { getAccessTokenFromCookies } from '@/services/authServices';

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  
  // Use a ref to track the current socket to avoid stale closures in listeners
  const socketRef = useRef<Socket | null>(null);

  const setupListeners = useCallback((socketInstance: Socket) => {
    // console.log('[useSocket] Setting up listeners for socket:', socketInstance.id || 'new-socket');
    
    // Remove potential existing listeners to avoid duplicates
    socketInstance.off('connect');
    socketInstance.off('disconnect');
    socketInstance.off('connect_error');

    socketInstance.on('connect', () => {
      console.log(' WebSocket connected');
      setIsConnected(true);
      setConnectionError(null);
    });

    socketInstance.on('disconnect', (reason: string) => {
      console.log(' WebSocket disconnected event:', reason);
      setIsConnected(false);
    });

    socketInstance.on('connect_error', (error: Error) => {
      console.error(' WebSocket connection error event:', error.message);
      setConnectionError(error.message);
      setIsConnected(false);
    });
    
    // Initial state check - IMPORTANT: if already connected, the 'connect' event won't fire again
    if (socketInstance.connected) {
      //console.log(' Socket already connected:', socketInstance.id);
      setIsConnected(true);
      setConnectionError(null);
    } else {
      setIsConnected(false);
    }
  }, []);

  const cleanupListeners = useCallback((socketInstance: Socket) => {
    // console.log('[useSocket] Cleaning up listeners for socket:', socketInstance.id || 'instance');
    socketInstance.off('connect');
    socketInstance.off('disconnect');
    socketInstance.off('connect_error');
  }, []);

  useEffect(() => {
    // console.log('[useSocket] Hook mounted, starting observer');

    // 1. Observe changes to the global socket instance
    const unsubscribe = onSocketChange((newSocket) => {
      // console.log('[useSocket] Global socket instance changed:', !!newSocket);
      
      // Cleanup OLD socket if it exists and is different
      if (socketRef.current && socketRef.current !== newSocket) {
        cleanupListeners(socketRef.current);
      }

      socketRef.current = newSocket;
      setSocket(newSocket);
      
      if (newSocket) {
        setupListeners(newSocket);
      } else {
        setIsConnected(false);
      }
    });

    // 2. Start initial connection if needed
    const startInitialConnection = async () => {
      try {
        const token = await getAccessTokenFromCookies();
        if (token) {
          // console.log('[useSocket] Triggering initial connection with token');
          getSocket(token);
          //       socketInstance.onAny((event: string, data) => {
          // console.log('Socket Event:', event, data);
          // });
        } else {
          // console.warn('[useSocket] No token found for initial connection');
          setConnectionError('No authentication token found');
        }
      } catch (err) {
        console.error('[useSocket] Failed initial connection:', err);
      }
    };

    startInitialConnection();

    return () => {
      // console.log('[useSocket] Hook unmounting');
      unsubscribe();
      if (socketRef.current) {
        cleanupListeners(socketRef.current);
      }
    };
  }, [setupListeners, cleanupListeners]);

  return { socket, isConnected, connectionError };
}
