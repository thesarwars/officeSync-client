import { io, Socket } from 'socket.io-client';
let socket: Socket | null = null;
/**
 * Initialize and return the Socket.IO client
 * @param token - JWT authentication token
 * @returns Socket instance
 */
export function getSocket(token: string): Socket {
 if (!socket || !socket.connected) {
 const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';
 const wsPath = process.env.NEXT_PUBLIC_WS_PATH || '/ws.io';
 socket = io(wsUrl, {
 path: wsPath,
 auth: {
 token: token, // JWT token for authentication
 },
 transports: ['websocket', 'polling'], // Prefer WebSocket, fallback to polling
 reconnection: true,
 reconnectionDelay: 1000,
 reconnectionDelayMax: 5000,
 reconnectionAttempts: 5,
 });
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
 }
}
/**
 * Check if socket is connected
 */
export function isSocketConnected(): boolean {
 return socket?.connected ?? false;
}