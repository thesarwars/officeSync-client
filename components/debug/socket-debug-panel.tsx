'use client';

import { useSocketContext } from '@/providers/socket-provider';

export function SocketDebugPanel() {
  const { socket, isConnected, connectionError } = useSocketContext();

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg shadow-lg max-w-sm z-50">
      <h3 className="font-bold mb-2">WebSocket Debug</h3>
      <div className="space-y-1 text-sm">
        <p>Status: {isConnected ? '🟢 Connected' : '🔴 Disconnected'}</p>
        <p>Socket ID: {socket?.id || 'N/A'}</p>
        {connectionError && (
          <p className="text-red-300">Error: {connectionError}</p>
        )}
      </div>
      <div className="mt-4 space-y-2">
        <button
          onClick={() => socket?.emit('heartbeat')}
          className="bg-blue-600 px-3 py-1 rounded text-xs hover:bg-blue-700"
        >
          Send Heartbeat
        </button>
        <button
          onClick={() => socket?.emit('presence:get-online-users')}
          className="bg-green-600 px-3 py-1 rounded text-xs ml-2 hover:bg-green-700"
        >
          Get Online Users
        </button>
      </div>
    </div>
  );
}
