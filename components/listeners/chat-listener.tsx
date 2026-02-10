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
          { type: 'ChatMessages', id: chatId },
          'ChatList'
        ]));
      } else {
        dispatch(chatApi.util.invalidateTags(['ChatList']));
      }
      // Always invalidate total unread count on new message
      dispatch(chatApi.util.invalidateTags(['UnreadCount']));
    };

    const handleReadReceipt = (data: any) => {
      const chatId = data.chatId || data.payload?.chatId;
      if (chatId) {
        dispatch(chatApi.util.invalidateTags([
          { type: 'Chat', id: chatId }, 
          { type: 'ChatMessages', id: chatId },
          'ChatList'
        ]));
      } else {
        dispatch(chatApi.util.invalidateTags(['ChatList']));
      }
      dispatch(chatApi.util.invalidateTags(['UnreadCount']));
    };

    const handleReadAll = (data: any) => {
      const chatId = data.chatId || data.payload?.chatId;
      if (chatId) {
        dispatch(chatApi.util.invalidateTags([
          { type: 'Chat', id: chatId }, 
          { type: 'ChatMessages', id: chatId },
          'ChatList'
        ]));
      } else {
        dispatch(chatApi.util.invalidateTags(['ChatList']));
      }
      dispatch(chatApi.util.invalidateTags(['UnreadCount']));
    }

    const handleMessageDeleted = (data: any) => {
      const chatId = data.chatId || data.payload?.chatId;
      if (chatId) {
        dispatch(chatApi.util.invalidateTags([
          { type: 'Chat', id: chatId }, 
          { type: 'ChatMessages', id: chatId },
          'ChatList'
        ]));
      } else {
        dispatch(chatApi.util.invalidateTags(['ChatList']));
      }
      dispatch(chatApi.util.invalidateTags(['UnreadCount']));
    };

    socket.on('chat:message:new', handleNewMessage);
    socket.on('chat:read-receipt', handleReadReceipt);
    socket.on('chat:read-all', handleReadAll);
    socket.on('chat:message:deleted', handleMessageDeleted);

    return () => {
      socket.off('chat:message:new', handleNewMessage);
      socket.off('chat:read-receipt', handleReadReceipt);
      socket.off('chat:read-all', handleReadAll);
      socket.off('chat:message:deleted', handleMessageDeleted);
    };
  }, [socket, isConnected, dispatch]);

  return null;
}
