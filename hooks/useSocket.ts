/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { getAccessTokenFromCookies } from '@/services/authServices';

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    let socketInstance: any;
    const initializeSocket = async () => {
      try {
        const token = await getAccessTokenFromCookies();
        
        if (!token) {
          setConnectionError('No authentication token found');
          return;
        }

         socketInstance = getSocket(token);
        //  socketInstance.onAny((event: string, data: any) => {
        //   console.log('Socket Event:', event, data);
        //   });

        // Connection event handlers
        socketInstance.on('connect', () => {
          console.log('WebSocket connected:', socketInstance.id);
          setIsConnected(true);
          setConnectionError(null);
        });

        socketInstance.on('disconnect', (reason: string) => {
          console.log('WebSocket disconnected:', reason);
          setIsConnected(false);
        });

        socketInstance.on('connect_error', (error: Error) => {
          console.error('WebSocket connection error:', error.message);
          setConnectionError(error.message);
          setIsConnected(false);
        });

        socketInstance.on('connection:acknowledged', () => {
          //data: { userId: string; tenantId: string; timestamp: string }
          // console.log('Connection acknowledged:', data);
          // data contains: { userId, tenantId, timestamp }
        });

        setSocket(socketInstance);

        // Cleanup on unmount
        // return () => {
        //   socketInstance.off('connect');
        //   socketInstance.off('disconnect');
        //   socketInstance.off('connect_error');
        //   socketInstance.off('connection:acknowledged');
        //   disconnectSocket();
        //   setSocket(null);
        //   setIsConnected(false);
        // };
      } catch (error) {
        console.error('Failed to initialize socket:', error);
        setConnectionError('Failed to initialize WebSocket connection');
      }
    };

    initializeSocket();
     return () => {
    if (socketInstance) {
      socketInstance.off('connect');
      socketInstance.off('disconnect');
      socketInstance.off('connect_error');
      socketInstance.off('connection:acknowledged');
      disconnectSocket();
      setSocket(null);
      setIsConnected(false);
    }
  };
  }, []);

  return { socket, isConnected, connectionError };
}
