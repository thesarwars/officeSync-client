import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;
const listeners = new Set<(socket: Socket | null) => void>();

/**
 * Register a listener for socket instance changes
 */
export function onSocketChange(listener: (socket: Socket | null) => void) {
  listeners.add(listener);
  // Initial call with current state
  listener(socket);
  return () => listeners.delete(listener);
}

function notifyListeners() {
  listeners.forEach(l => l(socket));
}

/**
 * Initialize and return the Socket.IO client
 * @param token - JWT authentication token
 * @returns Socket instance
 */
export function getSocket(token: string): Socket {
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';
  const wsPath = process.env.NEXT_PUBLIC_WS_PATH || '/ws.io';

  if (!socket || !socket.connected) {
    socket = io(wsUrl, {
      path: wsPath,
      auth: {
        token: token,
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });
    notifyListeners();
  }
  return socket;
}

/**
 * Disconnect and cleanup socket connection
 */
export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
    notifyListeners();
  }
}

/**
 * Check if socket is connected
 */
export function isSocketConnected(): boolean {
  return socket?.connected ?? false;
}