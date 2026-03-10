'use client';

import { useEffect, useCallback, useRef, useState, useMemo } from 'react';
import { Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { MessageResponse, TypingUser } from '@/types/chatType/messageType';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store';
// import { chatApi } from '@/lib/api/chatApi';
import { 
    updateMessageStatusInCache, 
    updateSingleMessageInCache, 
    removeMessageFromCache 
} from '@/lib/utils/RtkQueryChatCacheUpdate';


interface UseChatSocketProps {
    socket: Socket | null;
    isConnected: boolean;
    chatId: string | null;
    currentUserId: string;
}

export function useChatSocket({
    socket,
    isConnected,
    chatId,
    currentUserId
}: UseChatSocketProps) {
    const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const remoteTypingTimersRef = useRef<Record<string, NodeJS.Timeout>>({});
    const dispatch = useDispatch<AppDispatch>();

    const markAsRead = useCallback(
        (messageId: string | 'all') => {
            if (!socket || !isConnected || !chatId || !messageId) return;
            socket.emit('chat:read', { chatId, messageId });
        },
        [socket, isConnected, chatId]
    );

    const markAsDelivered = useCallback(    
        (messageId: string) => {
            if (!socket || !isConnected || !chatId || !messageId) return;
            socket.emit('chat:delivered', { chatId, messageId });
        },
        [socket, isConnected, chatId]
    );

    const handleTyping = useCallback((data: { chatId: string; userId: string; displayName: string; isTyping: boolean }) => {
        if (data?.chatId === chatId && data?.userId !== currentUserId) {
            setTypingUsers((prev) => {
                if (data?.isTyping) {
                    if (remoteTypingTimersRef.current[data?.userId]) {
                        clearTimeout(remoteTypingTimersRef.current[data?.userId]);
                    }

                    remoteTypingTimersRef.current[data?.userId] = setTimeout(() => {
                        setTypingUsers(curr => curr.filter(u => u?.userId !== data?.userId));
                        delete remoteTypingTimersRef.current[data?.userId];
                    }, 5000);

                    if (!prev.some(u => u?.userId === data?.userId)) {
                        return [...prev, { userId: data?.userId, displayName: data?.displayName }];
                    }
                    return prev;
                } else {
                    if (remoteTypingTimersRef.current[data?.userId]) {
                        clearTimeout(remoteTypingTimersRef.current[data?.userId]);
                        delete remoteTypingTimersRef.current[data?.userId];
                    }
                    return prev.filter((u) => u?.userId !== data?.userId);
                }
            });
        }
    }, [chatId, currentUserId]);

    useEffect(() => {
        if (!socket || !isConnected || !chatId) return;

        const handleNewMessage = (message: MessageResponse) => {
            if (message?.chatId === chatId) {
                if (message?.senderId !== currentUserId) {
                    markAsDelivered(message.id);
                    markAsRead(message.id);
                }
                // RTK cache update happens in chat-listener.tsx
            }
        };

        const handleMessageUpdated = (updatedMessage: MessageResponse) => {
            if (updatedMessage?.chatId === chatId) {
                updateSingleMessageInCache(dispatch, chatId, updatedMessage.id, updatedMessage);
            }
        };

        const handleDelivered = (data: { messageId: string; userId: string; deliveredAt: string }) => {
            if (chatId) {
                updateMessageStatusInCache(dispatch, chatId, {
                    messageId: data.messageId,
                    userId: data.userId,
                    type: 'delivered'
                });
            }
        };

        const handleMessageDeleted = (data: { messageId: string; chatId?: string }) => {
            if (data?.messageId && (!data?.chatId || data?.chatId === chatId)) {
                removeMessageFromCache(dispatch, chatId as string, data.messageId);
            }
        };
    
        const handleReadReceipt = (data: { messageId: string; userId: string; displayName?: string; readAt: string; isReadByAll?: boolean }) => {
            if (chatId) {
                updateMessageStatusInCache(dispatch, chatId, {
                    messageId: data.messageId,
                    userId: data.userId,
                    type: 'read',
                    displayName: data.displayName,
                    isReadByAll: data.isReadByAll
                });
            }
        };

        socket.on('chat:message:new', handleNewMessage);
        socket.on('chat:message:updated', handleMessageUpdated);
        socket.on('chat:message:deleted', handleMessageDeleted);
        socket.on('chat:typing', handleTyping);
        socket.on('chat:delivery-receipt', handleDelivered);
        socket.on('chat:read-receipt', handleReadReceipt);

        socket.emit('chat:subscribe', { chatId }, (res: { status: string; error?: string }) => {
            if (res?.status === 'subscribed' || res?.status === 'ok') {
                setIsSubscribed(true);
            } else if (res?.error) {
                console.error('[useChatSocket] Subscription error:', res?.error);
                toast.error('Failed to join chat', { description: res?.error });
            }
        });

        socket.emit('chat:window:open', { chatId });
        markAsRead('all');

        return () => {
            socket.off('chat:message:new', handleNewMessage);
            socket.off('chat:message:updated', handleMessageUpdated);
            socket.off('chat:message:deleted', handleMessageDeleted);
            socket.off('chat:typing', handleTyping);
            socket.off('chat:read-receipt', handleReadReceipt);
            socket.off('chat:delivery-receipt', handleDelivered);

            socket.emit('chat:window:close', { chatId });
            socket.emit('chat:unsubscribe', { chatId });
            setIsSubscribed(false);
            
            Object.values(remoteTypingTimersRef.current).forEach(clearTimeout);
            remoteTypingTimersRef.current = {};
        };
    }, [socket, isConnected, chatId, currentUserId, handleTyping, markAsRead, markAsDelivered, dispatch]);

    const startTyping = useCallback(() => {
        if (!socket || !isConnected || !chatId) return;
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        socket.emit('chat:typing:start', { chatId });
        typingTimeoutRef.current = setTimeout(() => {
            socket.emit('chat:typing:stop', { chatId });
        }, 2000);
    }, [socket, isConnected, chatId]);

    const stopTyping = useCallback(() => {
        if (!socket || !isConnected || !chatId) return;
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }
        socket.emit('chat:typing:stop', { chatId });
    }, [socket, isConnected, chatId]);

    return useMemo(() => ({
        typingUsers,
        isSubscribed,
        startTyping,
        stopTyping,
        markAsRead,
        markAsDelivered
    }), [
        typingUsers,
        isSubscribed,
        startTyping,
        stopTyping,
        markAsRead,
        markAsDelivered
    ]);
}

