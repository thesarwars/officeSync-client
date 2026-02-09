/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { useDispatch } from 'react-redux';
import { chatApi } from '@/lib/api/chatApi';

export function ChatListener() {
  const { socket, isConnected } = useSocketContext();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleNewMessage = (message: any) => {
      const chatId = message.chatId || message.payload?.chatId;
      if (chatId) {
        dispatch(chatApi.util.invalidateTags([
          { type: 'Chat', id: chatId },
          'ChatList'
        ]));
      } else {
        dispatch(chatApi.util.invalidateTags(['ChatList']));
      }
    };

    const handleReadReceipt = (data: any) => {
      const chatId = data.chatId || data.payload?.chatId;
      dispatch(chatApi.util.invalidateTags(chatId ? [{ type: 'Chat', id: chatId }, 'ChatList'] : ['ChatList']));
    };

    const handleReadAll = (data: any) => {
      const chatId = data.chatId || data.payload?.chatId;
      dispatch(chatApi.util.invalidateTags(chatId ? [{ type: 'Chat', id: chatId }, 'ChatList'] : ['ChatList']));
    }

    socket.on('chat:message:new', handleNewMessage);
    socket.on('chat:read-receipt', handleReadReceipt);
    socket.on('chat:read-all', handleReadAll);

    return () => {
      socket.off('chat:message:new', handleNewMessage);
      socket.off('chat:read-receipt', handleReadReceipt);
      socket.off('chat:read-all', handleReadAll);
    };
  }, [socket, isConnected, dispatch]);

  return null;
}
