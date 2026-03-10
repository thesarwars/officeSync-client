'use client';

import React, { useEffect, useCallback, useRef, useState } from 'react';
import { Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { MessageResponse, TypingUser } from '@/types/chatType/messageType';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/lib/store';
// import { chatApi } from '@/lib/api/chatApi';
import { updateMessageStatusInCache } from '@/lib/utils/RtkQueryChatCacheUpdate';


interface UseChatSocketProps {
    socket: Socket | null;
    isConnected: boolean;
    chatId: string | null;
    currentUserId: string;
    allMessagesRef: React.RefObject<MessageResponse[]>;
    setRealtimeMessages: React.Dispatch<React.SetStateAction<MessageResponse[]>>;
    removeMessage: (messageId: string) => void;
}

export function useChatSocket({
    socket,
    isConnected,
    chatId,
    currentUserId,
    allMessagesRef,
    setRealtimeMessages,
    removeMessage
}: UseChatSocketProps) {
    const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const remoteTypingTimersRef = useRef<Record<string, NodeJS.Timeout>>({});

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
            // console.log('markAsDelivered from useChatSocket', messageId);
           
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

    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        if (!socket || !isConnected || !chatId) return;

        const handleNewMessage = (message: MessageResponse) => {
            // console.log('[useChatSocket] Received chat:message:new:', message);
            if (message?.chatId === chatId) {
                if (message?.senderId !== currentUserId) {
                    markAsDelivered(message.id);
                    markAsRead(message.id);
                }

                setRealtimeMessages((prev) => {
                    if (prev.some(m => m?.id === message?.id)) return prev;
                    if (message?.clientId) {
                        const optimisticIndex = prev.findIndex(m => m?.clientId === message?.clientId);
                        if (optimisticIndex !== -1) {
                            return prev.map((m, i) => i === optimisticIndex ? message : m);
                        }
                    }
                    return [...prev, message];
                });
            }
        };

        const handleMessageUpdated = (updatedMessage: MessageResponse) => {
            if (updatedMessage?.chatId === chatId) {
                // Update local state
                setRealtimeMessages((prev) => {
                    const exists = prev.some(m => m?.id === updatedMessage?.id);
                    if (exists) {
                        return prev.map((m) => (m?.id === updatedMessage?.id ? updatedMessage : m));
                    }
                    return [...prev, updatedMessage];
                });

                // Update local state is enough, no need for API refetch
                // dispatch(chatApi.util.invalidateTags([{ type: 'ChatMessages', id: chatId }]));
            }
        };

        const handleDelivered = (data: { messageId: string; userId: string; deliveredAt: string }) => {
            //   console.log('handleDelivered from useChatSocket', data);
            
            // 1. Update RTK Query cache for background persistence
            if (chatId) {
                updateMessageStatusInCache(dispatch, chatId, {
                    messageId: data.messageId,
                    userId: data.userId,
                    type: 'delivered'
                });
            }

            setRealtimeMessages((prev) => {
                const existing = prev.find(m => m?.id === data?.messageId) || allMessagesRef.current.find(m => m?.id === data?.messageId);
                
                if (!existing) {
                    console.warn('[useChatSocket] handleDelivered: Message not found in local state:', data.messageId);
                    return prev;
                }

                const alreadyDelivered = existing?.deliveredTo?.includes(data?.userId);
                const updated = {
                    ...existing,
                    deliveredTo: alreadyDelivered ? existing?.deliveredTo : [...(existing?.deliveredTo || []), data?.userId],
                    updatedAt: new Date().toISOString()
                };

                const isInRealtime = prev.some(m => m?.id === data?.messageId);
                return isInRealtime 
                    ? prev.map(m => m?.id === data?.messageId ? updated : m)
                    : [...prev, updated];
            });
        };

        const handleMessageDeleted = (data: { messageId: string; chatId?: string }) => {
            // console.log('handleMessageDeleted', data);
            // Relaxed check: if chatId matches OR if chatId is missing from payload
            // (since we only listen to current chatId room anyway)
            if (data?.messageId && (!data?.chatId || data?.chatId === chatId)) {
                removeMessage(data.messageId);
                // Also update realtime state for good measure
                setRealtimeMessages((prev) => prev.filter((m) => m?.id !== data?.messageId));
            }
        };
    
        const handleReadReceipt = (data: { messageId: string; userId: string; displayName?: string; readAt: string; isReadByAll?: boolean }) => {
            // console.log('handleReadReceipt from useChatSocket', data);
            
            // 1. Update RTK Query cache for background persistence
            if (chatId) {
                updateMessageStatusInCache(dispatch, chatId, {
                    messageId: data.messageId,
                    userId: data.userId,
                    type: 'read',
                    displayName: data.displayName,
                    isReadByAll: data.isReadByAll
                });
            }

            setRealtimeMessages((prev) => {
                const allSorted = allMessagesRef.current;
                const readIndex = allSorted.findIndex(m => m?.id === data?.messageId);
                if (readIndex === -1) return prev;

                const updates: MessageResponse[] = [];
                let changed = false;

                for (let i = 0; i <= readIndex; i++) {
                    const m = allSorted[i];
                    if (m?.senderId === currentUserId && !m?.readBy?.includes(data?.userId)) {
                        updates.push({
                            ...m,
                            readBy: [...(m?.readBy || []), data?.userId],
                            readByInfo: {
                                ...m?.readByInfo,
                                readByUsers: [...(m?.readByInfo?.readByUsers || []), { id: data?.userId, displayName: data?.displayName || 'Team Member' }],
                                isReadByAll: data?.isReadByAll ?? true
                            },
                            updatedAt: new Date().toISOString()
                        });
                        changed = true;
                    } else if (m?.id === data?.messageId && m?.readByInfo?.isReadByAll !== data?.isReadByAll) {
                         updates.push({
                            ...m,
                            readByInfo: {
                                ...m?.readByInfo,
                                isReadByAll: data?.isReadByAll ?? m?.readByInfo?.isReadByAll
                            },
                            updatedAt: new Date().toISOString()
                        });
                        changed = true;
                    }
                }

                if (!changed) return prev;
                const updatedIds = new Set(updates.map(u => u?.id));
                return [...prev.filter(m => !updatedIds.has(m?.id)), ...updates];
            });
        };

        socket.on('chat:message:new', handleNewMessage);
        socket.on('chat:message:updated', handleMessageUpdated);
        socket.on('chat:message:deleted', handleMessageDeleted);
        socket.on('chat:typing', handleTyping);
        socket.on('chat:delivery-receipt', handleDelivered);
        socket.on('chat:read-receipt', handleReadReceipt);

        // Subscription logic
        socket.emit('chat:subscribe', { chatId }, (res: { status: string; error?: string }) => {
            if (res?.status === 'subscribed' || res?.status === 'ok') {
                setIsSubscribed(true);
                // console.log(`[useChatSocket] Subscribed to chat: ${chatId} at ${new Date().toISOString()}`);
                
                // Invalidate on mount/subscribe to ensure the window has fresh history and metadata
                // if (chatId) {
                //     dispatch(chatApi.util.invalidateTags([
                //         // { type: 'Chat', id: chatId },
                //         { type: 'ChatMessages', id: chatId }
                //     ]));
                // }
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
            // console.log(`[useChatSocket] Unsubscribing from chat: ${chatId} at ${new Date().toISOString()}`);
            setIsSubscribed(false);

            // Invalidate chat to ensure sidebar reflects last status after leaving active window
            // if (chatId) {
            //     dispatch(chatApi.util.invalidateTags([
            //         { type: 'Chat', id: chatId },
            //         { type: 'ChatMessages', id: chatId }
            //     ]));
            // }

            // Clear all typing timers on unmount/cleanup
            Object.values(remoteTypingTimersRef.current).forEach(clearTimeout);
            remoteTypingTimersRef.current = {};
        };
    }, [socket, isConnected, chatId, currentUserId, handleTyping, markAsRead, markAsDelivered, setRealtimeMessages, allMessagesRef, dispatch, removeMessage]);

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

    return {
        typingUsers,
        isSubscribed,
        startTyping,
        stopTyping,
        markAsRead,
        markAsDelivered
    };
}
