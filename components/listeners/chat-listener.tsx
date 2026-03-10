/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { useDispatch, useSelector } from 'react-redux';
import { playNotificationSound } from '@/lib/utils/soundUtils';
import { AppDispatch, RootState } from '@/lib/store';
import { chatApi } from '@/lib/api/chatApi';
import { useRef } from 'react';
import { useParams } from 'next/navigation';
import { useChatManagerContext } from '@/components/modules/dashboard/chat/ChatManagerContext';
import { ChatWindow } from '@/components/modules/dashboard/chat/types';
import { MessageResponse } from '@/types/chatType/messageType';
import { updateGlobalUnreadCount, updateSpecificChatCache, updateChatMessagesCache, updateMessageStatusInCache, updateSingleMessageInCache, removeMessageFromCache } from '@/lib/utils/RtkQueryChatCacheUpdate';
import { toast } from 'sonner';

export function ChatListener() {
  const { socket, isConnected } = useSocketContext();
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.user.user);
  const params = useParams();
  const { chatWindows } = useChatManagerContext();
  const activeChatId = params?.chatId as string | undefined;
  
  const socketUserIdRef = useRef<string | null>(null);
  const lastProcessedMsgIdRef = useRef<string | null>(null);
  const activeChatsRef = useRef<{ activeChatId?: string; chatWindows: ChatWindow[] }>({
    activeChatId,
    chatWindows
  });

  // Keep the ref in sync with latest state
  useEffect(() => {
    activeChatsRef.current = { activeChatId, chatWindows };
  }, [activeChatId, chatWindows]);

  // Helper to determine if a chat is currently actively being viewed
  const isChatActiveRef = (chatId: string) => {
    const { activeChatId: id, chatWindows: windows } = activeChatsRef.current;
    if (chatId === id) return true;
    return windows.some(w => w.memberId === chatId && !w.isMinimized);
  };

  useEffect(() => {
    // console.log('[ChatListener] Effect running, socket:', !!socket, 'isConnected:', isConnected);
    if (!socket || !isConnected) return;

    // const refreshGlobalUnread = (messageId: string, chatId: string, senderId: string) => {
    //   const myId = socketUserIdRef.current || currentUser?.id;
    //   // 1. Only if from someone else
    //   // 2. Only if the chat is NOT active (if active, we wait for read-receipt)
    //   // 3. Deduplicate: Only if we haven't processed this message ID yet
    //   if (senderId !== myId && !isChatActiveRef(chatId) && lastProcessedMsgIdRef.current !== messageId) {
    //     lastProcessedMsgIdRef.current = messageId;
    //     dispatch(chatApi.util.invalidateTags(['UnreadCount']));
    //   }
    // };

    const markAsDelivered = (chatId: string, messageId: string) => {
      if (!socket || !isConnected || !chatId || !messageId) return;
      socket.emit('chat:delivered', { chatId, messageId });
    };

    const handleNewMessage = (message: MessageResponse) => {
      // console.log('RT Sync: New message received via chat-listener', message);
      const chatId = message.chatId;
      const myId = socketUserIdRef.current || currentUser?.id;
      
      if (!chatId) return;

      const isFromMe = message.senderId === myId;
      const isActive = isChatActiveRef(chatId);

      // 1. Update the specific chat detail cache (last message, unread count)
      updateSpecificChatCache(dispatch, chatId, message, isFromMe, isActive);

      // 2. Update the messages history cache in the background
      updateChatMessagesCache(dispatch, chatId, message);

      if (!isActive && !isFromMe) {
          if (lastProcessedMsgIdRef.current !== message.id) {
             lastProcessedMsgIdRef.current = message.id;
             updateGlobalUnreadCount(dispatch, 1);
          }

          markAsDelivered(chatId, message.id);
          playNotificationSound();
          // toast.info(`${message.sender?.displayName || 'New Message'}: ${message.body || 'New message'}`);
      } else if (isActive && !isFromMe) {
          // If active, it will be handled by useChatSocket but for safety 
          // we can also mark as delivered here if needed, 
          // though useChatSocket is preferred for active windows.
      }
    };

    const handleNewNotification = (notification: any) => {
      //  console.log('RT Sync: New message received via chat-listener notification', notification);
      if (notification.type === 'chat_message') {
        const chatId = notification.payload?.chatId;
        const messageId = notification.payload?.messageId || notification.payload?.id;
        const senderId = notification.payload?.actor?.id;

        const myId = socketUserIdRef.current || currentUser?.id;
  
        if (!chatId) return;

        const isFromMe = senderId === myId;
        const isActive = isChatActiveRef(chatId);
        const newMessage ={
          id: messageId,
          preview: notification.payload?.preview,
          senderId: senderId,
          senderName: notification.payload?.senderName,
          createdAt: notification.payload?.createdAt,
        }

        updateSpecificChatCache(dispatch, chatId, newMessage, isFromMe, isActive);

       

        if (!isActive && !isFromMe) {
          if (lastProcessedMsgIdRef.current !== messageId) {
            lastProcessedMsgIdRef.current = messageId;
       
       // Use our global helper to increment the unread count in Topbar
            updateGlobalUnreadCount(dispatch, 1);
          }

          markAsDelivered(chatId, messageId);
           // Invalidate message history so it refetches when user opens the chat
          dispatch(chatApi.util.invalidateTags([{ type: 'ChatMessages', id: chatId }]));
          playNotificationSound();
          toast.info(`${notification.payload?.chatName || 'New Message'}: ${notification.payload?.preview || 'New message'}`);

        }
      }
    };

    const handleConnectionAck = (data: { userId: string }) => {
      socketUserIdRef.current = data.userId;
    };

    const handleDelivered = (data: any) => {
      // console.log('RT Sync: Delivered listen from server in chat-listener', data);
      const chatId = data.chatId || data.payload?.chatId;
      const messageId = data.messageId || data.payload?.messageId;
      const userId = data.userId || data.payload?.userId;

      if (chatId && messageId && userId) {
        updateMessageStatusInCache(dispatch, chatId, {
          messageId,
          userId,
          type: 'delivered'
        });
      }
    };

    const handleReadReceipt = (data: any) => {
      // console.log('RT Sync: Read receipt received via chat-listener', data);
      const chatId = data.chatId || data.payload?.chatId;
      const messageId = data.messageId || data.payload?.messageId;
      const userId = data.userId || data.payload?.userId;
      const displayName = data.displayName || data.payload?.displayName;
      const isReadByAll = data.isReadByAll ?? data.payload?.isReadByAll;

      if (chatId && messageId && userId) {
        updateMessageStatusInCache(dispatch, chatId, {
          messageId,
          userId,
          type: 'read',
          displayName,
          isReadByAll
        });
      }
      
      // Always refresh unread if any chat was read, to keep Topbar in sync
      if (chatId) {
        // dispatch(chatApi.util.invalidateTags(['UnreadCount']));
      }
    };

    // const handleReadAll = (data: any) => {
    //   const chatId = data.chatId || data.payload?.chatId;
    //   if (chatId) {
    //     if (!isChatActiveRef(chatId)) {
    //       dispatch(chatApi.util.invalidateTags([
    //         { type: 'ChatMessages', id: chatId }
    //       ]));
    //     }
    //   }
    //   // Always refresh global unread count when any chat is marked read
    //   if (chatId) {
    //     dispatch(chatApi.util.invalidateTags(['UnreadCount']));
    //   }
    // }

    const handleMessageDeleted = (data: any) => {
      // console.log('RT Sync: Message deleted received via chat-listener', data);
      const chatId = data.chatId || data.payload?.chatId;
      const messageId = data.messageId || data.payload?.messageId;
      if (chatId && messageId) {
        removeMessageFromCache(dispatch, chatId, messageId);
        // dispatch(chatApi.util.invalidateTags([
        //     { type: "Chat", id: chatId },
        // ]));
      }
    };

    const handleMessageUpdated = (data: any) => {
      // console.log('RT Sync: Message updated received via chat-listener', data);
      const chatId = data.chatId || data.payload?.chatId;
      const messageId = data.messageId || data.payload?.messageId || data.id;
      const updates = data.payload || data;
      if (chatId && messageId) {
        updateSingleMessageInCache(dispatch, chatId, messageId, updates);
        //    dispatch(chatApi.util.invalidateTags([
        //     { type: "Chat", id: chatId },
        // ]));
      }
    };

    // console.log('[ChatListener] Registering socket event listeners...');
    socket.on('chat:message:new', handleNewMessage);
    socket.on('notification:new', handleNewNotification);
    socket.on('chat:delivery-receipt', handleDelivered);
    socket.on('chat:read-receipt', handleReadReceipt);
    // socket.on('chat:read-all', handleReadAll);
    socket.on('chat:message:deleted', handleMessageDeleted);
    socket.on('chat:message:updated', handleMessageUpdated);
    socket.on('connection:acknowledged', handleConnectionAck);

    return () => {
      socket.off('chat:message:new', handleNewMessage);
      socket.off('notification:new', handleNewNotification);
      socket.off('chat:delivery-receipt', handleDelivered);
      socket.off('chat:read-receipt', handleReadReceipt);
      // socket.off('chat:read-all', handleReadAll);
      socket.off('chat:message:deleted', handleMessageDeleted);
      socket.off('chat:message:updated', handleMessageUpdated);
      socket.off('connection:acknowledged', handleConnectionAck);
    };
  }, [socket, isConnected, dispatch, currentUser?.id]);

  return null;
}
