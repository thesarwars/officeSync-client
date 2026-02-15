/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { chatApi } from '@/lib/api/chatApi';
import { useRef } from 'react';
import { useParams } from 'next/navigation';
import { useChatManagerContext } from '@/components/modules/dashboard/chat/ChatManagerContext';

export function ChatListener() {
  const { socket, isConnected } = useSocketContext();
  const dispatch = useDispatch();
  const currentUser = useSelector((state: RootState) => state.user.user);
  const params = useParams();
  const { chatWindows } = useChatManagerContext();
  const activeChatId = params?.chatId as string | undefined;
  
  const socketUserIdRef = useRef<string | null>(null);
  const activeChatsRef = useRef<{ activeChatId?: string; chatWindows: any[] }>({
    activeChatId,
    chatWindows
  });

  // Keep the ref in sync with latest state
  useEffect(() => {
    activeChatsRef.current = { activeChatId, chatWindows };
  }, [activeChatId, chatWindows]);

  // Helper to determine if a chat is currently actively being viewed
  // It uses the Ref so it stays "transparent" to the socket useEffect
  const isChatActiveRef = (chatId: string) => {
    const { activeChatId: id, chatWindows: windows } = activeChatsRef.current;
    if (chatId === id) return true;
    return windows.some(w => w.memberId === chatId && !w.isMinimized);
  };

  useEffect(() => {
    if (!socket || !isConnected) return;

    const markAsDelivered = (chatId: string, messageId: string) => {
      if (!socket || !isConnected || !chatId || !messageId) return;
      socket.emit('chat:delivered', { chatId, messageId });
    };

    const handleNewMessage = (message: any) => {
      const chatId = message.chatId || message.payload?.chatId;
      const messageId = message.id || message.payload?.id;
      
      if (chatId && messageId) {
        const myId = socketUserIdRef.current || currentUser?.id;
        if (message?.senderId !== myId) {
          // Skip if we are already in this chat (specific useChat hook handles it)
          if (!isChatActiveRef(chatId)) {
            markAsDelivered(chatId, messageId);
          }
        }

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

    const handleNewNotification = (notification: any) => {
      if (notification.type === 'chat_message') {
        const chatId = notification.payload?.chatId;
        const messageId = notification.payload?.messageId || notification.payload?.id;
        const senderId = notification.payload?.actor?.id;

        if (chatId && messageId) {
          const myId = socketUserIdRef.current || currentUser?.id;
          if (senderId !== myId) {
            // Skip if we are already in this chat (specific useChat hook handles it)
            if (!isChatActiveRef(chatId)) {
              markAsDelivered(chatId, messageId);
            }
          }
        }
      }
    };

    const handleConnectionAck = (data: { userId: string }) => {
      socketUserIdRef.current = data.userId;
    };

    const handleDelivered = (data: any) => {
      const chatId = data.chatId || data.payload?.chatId;
      if (chatId) {
        dispatch(chatApi.util.invalidateTags([
          { type: 'Chat', id: chatId }, 
          { type: 'ChatMessages', id: chatId },
          'ChatList'
        ]));
      }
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
    socket.on('notification:new', handleNewNotification);
    socket.on('chat:delivery-receipt', handleDelivered);
    socket.on('chat:read-receipt', handleReadReceipt);
    socket.on('chat:read-all', handleReadAll);
    socket.on('chat:message:deleted', handleMessageDeleted);
    socket.on('connection:acknowledged', handleConnectionAck);

    return () => {
      socket.off('chat:message:new', handleNewMessage);
      socket.off('notification:new', handleNewNotification);
      socket.off('chat:delivery-receipt', handleDelivered);
      socket.off('chat:read-receipt', handleReadReceipt);
      socket.off('chat:read-all', handleReadAll);
      socket.off('chat:message:deleted', handleMessageDeleted);
      socket.off('connection:acknowledged', handleConnectionAck);
    };
  }, [socket, isConnected, dispatch, currentUser?.id]);

  return null;
}
