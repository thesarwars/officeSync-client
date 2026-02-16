'use client';

import { useEffect } from 'react';
import { Socket } from 'socket.io-client';
import {  getNewAccessToken } from '@/services/authServices';
import { disconnectSocket, getSocket } from '@/lib/socket';
import Cookies from 'js-cookie';

/**
 * Hook to manage automatic token refresh for WebSocket connection
 * Checks token expiration every 60 seconds and refreshes if needed
 */
export function useTokenManagement(socket: Socket | null) {

  useEffect(() => {
    const checkTokenExpiration = async () => {
      try {
        // Get current token
        // const token = await getAccessTokenFromCookies();
        const token = Cookies.get('accessToken');
        if (!token) return;

        // Decode JWT to get expiration (simple base64 decode)
        const payload = JSON.parse(atob(token.split('.')[1]));
        const tokenExpiresAt = payload.exp * 1000; // Convert to milliseconds
        const now = Date.now();
        const timeUntilExpiry = tokenExpiresAt - now;

        // If less than 5 minutes remaining, refresh token
        if (timeUntilExpiry < 5 * 60 * 1000) {
          console.log('Token expiring soon, refreshing...');
          const newToken = await getNewAccessToken();
          
          if (newToken) {
            // Reconnect socket with new token
            disconnectSocket();
            getSocket(newToken);
            console.log('Socket reconnected with new token');
          }
        }
      } catch (error) {
        console.error('Error checking token expiration:', error);
      }
    };

    // Check every minute
    const interval = setInterval(checkTokenExpiration, 60000);

    return () => clearInterval(interval);
  }, [socket]);
}
