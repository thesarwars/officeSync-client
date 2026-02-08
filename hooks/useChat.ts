'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { toast } from 'sonner';
import { MessageResponse, TypingUser } from '@/types/chatType/messageType';
import { useGetChatMessagesQuery } from '@/lib/api/chatApi';

export function useChat(chatId: string | null, currentUserId: string) {
    const { socket, isConnected } = useSocketContext();
    const [realtimeMessages, setRealtimeMessages] = useState<MessageResponse[]>([]);
    const [historicalMessages, setHistoricalMessages] = useState<MessageResponse[]>([]);
    const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
    const [isSubscribed, setIsSubscribed] = useState(false);
    
    // Pagination state
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const remoteTypingTimersRef = useRef<Record<string, NodeJS.Timeout>>({});
    
    // Reset state during render when chatId changes
    const [prevChatId, setPrevChatId] = useState(chatId);
    if (chatId !== prevChatId) {
        setPrevChatId(chatId);
        setPage(1);
        setHasMore(true);
        setHistoricalMessages([]);
        setRealtimeMessages([]);
    }

    // Fetch messages with pagination
    const { data: initialMessagesData, isFetching: isFetchingMessages, isLoading } = useGetChatMessagesQuery(
        { id: chatId as string, params: { page, limit: 20 } },
        { skip: !chatId }
    );

    // Process paginated data during render (adjusting state pattern)
    const [lastProcessedData, setLastProcessedData] = useState<unknown>(null);
    if (initialMessagesData && initialMessagesData !== lastProcessedData) {
        setLastProcessedData(initialMessagesData);
        
        const newMessages = (
            Array.isArray(initialMessagesData) 
                ? initialMessagesData 
                : (initialMessagesData?.messages || initialMessagesData?.data || [])
        ) as MessageResponse[];

        const total = initialMessagesData?.total || 0;
        const limit = initialMessagesData?.limit || 20;
        const totalPages = Math.ceil(total / limit);

        if (newMessages.length > 0) {
            setHistoricalMessages(prev => {
                const seen = new Set(prev.map(m => m.id));
                const uniqueNew = newMessages.filter(m => !seen.has(m.id));
                if (uniqueNew.length === 0) return prev;
                return [...uniqueNew, ...prev];
            });
        }

        const more = page < totalPages;
        if (more !== hasMore) {
            setHasMore(more);
        }
    }

    const loadMore = useCallback(() => {
        if (!isFetchingMessages && hasMore) {
            setPage(prev => prev + 1);
        }
    }, [isFetchingMessages, hasMore]);

    const markAsRead = useCallback(
        (messageId: string | 'all') => {
            if (!socket || !isConnected || !chatId || !messageId) return;
            // console.log('[useChat] Sending chat:read for:', messageId);
            socket.emit('chat:read', { chatId, messageId });
        },
        [socket, isConnected, chatId]
    );

    // Subscription and socket listeners are still in effects as they are external systems


    // Consolidate messages using useMemo
    const messages = useMemo(() => {
        // Combined messages, giving preference to realtime state
        const combined = [...realtimeMessages, ...historicalMessages];
        if (combined.length === 0) return [];

        const seenIds = new Set<string>();
        const seenClientIds = new Set<string>();
        
        return combined
            // Sort so that messages with "real" IDs and more certain properties come first if they share a clientId
            .sort((a, b) => {
                const aIsTemp = a.id.startsWith('temp-');
                const bIsTemp = b.id.startsWith('temp-');
                if (aIsTemp !== bIsTemp) return aIsTemp ? 1 : -1;
                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            })
            .filter((m) => {
                if (!m?.id) return false;
                
                // Deduplicate by database ID
                if (seenIds.has(m.id)) return false;
                
                // Deduplicate by clientId if it's optimistic
                if (m.clientId && seenClientIds.has(m.clientId)) return false;
                
                seenIds.add(m.id);
                if (m.clientId) seenClientIds.add(m.clientId);
                return true;
            })
            // Final chronological sort
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }, [historicalMessages, realtimeMessages]);

    // Keep a ref of all current messages for use inside socket callbacks to avoid closure issues
    const allMessagesRef = useRef<MessageResponse[]>([]);
    useEffect(() => {
        allMessagesRef.current = messages;
    }, [messages]);

    // Global debug listener
    // useEffect(() => {
    //     if (!socket) return;
    //     const onAny = (event: string, ...args: any[]) => {
    //         if (event.startsWith('chat:')) {
    //             console.log(`[useChat Socket Event] ${event}:`, args);
    //         }
    //     };
    //     socket.onAny(onAny);
    //     return () => {
    //         socket.offAny(onAny);
    //     };
    // }, [socket]);

    // Subscribe to chat room
    useEffect(() => {
        if (!socket || !isConnected || !chatId) return;

        console.log('[useChat] Sending chat:subscribe for:', chatId);
        socket.emit('chat:subscribe', { chatId }, (response: { status: string; error?: string }) => {
            // console.log('[useChat] chat:subscribe ACK:', response);
            if (response.status === 'subscribed' || response.status === 'ok') {
                // console.log('[useChat] Chat subscription active for:', chatId);
                setIsSubscribed(true);
            } else if (response.error) {
                console.error('[useChat] Chat subscription error:', response.error);
                toast.error('Failed to join chat', { description: response.error });
            }
        });

        socket.emit('chat:window:open', { chatId });
        
        // Initial mark as read when chat opens
        markAsRead('all');

        return () => {
            // console.log('[useChat] Unsubscribing from room:', chatId);
            socket.emit('chat:window:close', { chatId });
            socket.emit('chat:unsubscribe', { chatId });
            setIsSubscribed(false);
            setRealtimeMessages([]);
            setPage(1);
            setHasMore(true);
        };
    }, [socket, isConnected, chatId, markAsRead]);

    const handleTyping = useCallback((data: { chatId: string; userId: string; displayName: string; isTyping: boolean }) => {
        // console.log('[useChat] Incoming chat:typing raw data:', data);
        if (data.chatId === chatId && data.userId !== currentUserId) {
            setTypingUsers((prev) => {
                const isAlreadyInList = prev.some((u) => u.userId === data.userId);

                if (data.isTyping) {
                    // if user is already in the list, clear the timer and start a new one
                    if (remoteTypingTimersRef.current[data.userId]) {
                        clearTimeout(remoteTypingTimersRef.current[data.userId]);
                    }

                    remoteTypingTimersRef.current[data.userId] = setTimeout(() => {
                        setTypingUsers(curr => curr.filter(u => u.userId !== data.userId));
                        delete remoteTypingTimersRef.current[data.userId];
                    }, 5000);

                    if (!isAlreadyInList) {
                        return [...prev, { userId: data.userId, displayName: data.displayName }];
                    }
                    return prev;
                } else {
                    // if user is typing stop event, clear the timer
                    if (remoteTypingTimersRef.current[data.userId]) {
                        clearTimeout(remoteTypingTimersRef.current[data.userId]);
                        delete remoteTypingTimersRef.current[data.userId];
                    }
                    return prev.filter((u) => u.userId !== data.userId);
                }
            });
        }
    }, [chatId, currentUserId]);

    // Listen for socket events
    useEffect(() => {
        if (!socket || !isConnected || !chatId) return;

        const handleNewMessage = (message: MessageResponse) => {
            if (message.chatId === chatId) {
                // If message is from someone else, mark it as read immediately since we are in the chat
                if (message.senderId !== currentUserId) {
                    markAsRead(message.id);
                }

                setRealtimeMessages((prev) => {
                    // 1. If we already have this exact server ID, do nothing
                    if (prev.some(m => m.id === message.id)) return prev;
                    
                    // 2. If this is a real message with a clientId, check if it matches an optimistic one
                    if (message.clientId) {
                        const optimisticIndex = prev.findIndex(m => m.clientId === message.clientId);
                        if (optimisticIndex !== -1) {
                            // Replace optimistic message with the real one
                            return prev.map((m, i) => i === optimisticIndex ? message : m);
                        }
                    }
                    
                    // 3. Otherwise add it
                    return [...prev, message];
                });
            }
        };

        const handleMessageUpdated = (updatedMessage: MessageResponse) => {
            console.log('[useChat] Incoming chat:message:updated:', updatedMessage.id, 'isReadByAll:', updatedMessage.readByInfo?.isReadByAll);
            if (updatedMessage.chatId === chatId) {
                setRealtimeMessages((prev) => {
                    const isAlreadyInRealtime = prev.some(m => m.id === updatedMessage.id);
                    if (isAlreadyInRealtime) {
                        return prev.map((m) => (m.id === updatedMessage.id ? updatedMessage : m));
                    }
                    // If not in realtime yet, add it so it takes precedence over history
                    return [...prev, updatedMessage];
                });
            }
        };

        const handleDelivered = (data: { messageId: string; userId: string; deliveredAt: string }) => {
            setRealtimeMessages((prev) => {
                const existing = prev.find(m => m.id === data.messageId) || allMessagesRef.current.find(m => m.id === data.messageId);
                if (!existing) return prev;

                const alreadyDelivered = existing.deliveredTo?.includes(data.userId);
                const updated = {
                    ...existing,
                    deliveredTo: alreadyDelivered ? existing.deliveredTo : [...(existing.deliveredTo || []), data.userId]
                };

                const isAlreadyInRealtime = prev.some(m => m.id === data.messageId);
                return isAlreadyInRealtime 
                    ? prev.map(m => m.id === data.messageId ? updated : m)
                    : [...prev, updated];
            });
        };

        const handleMessageDeleted = (data: { messageId: string; chatId: string }) => {
            // console.log('[useChat] Incoming chat:message:deleted:', data);
            if (data.chatId === chatId) {
                setRealtimeMessages((prev) => prev.filter((m) => m?.id !== data.messageId));
            }
        };

        // const handleTyping = (data: { chatId: string; userId: string; displayName: string; isTyping: boolean }) => {
        //     console.log('[useChat] Incoming chat:typing:', data);
        //     if (data.chatId === chatId && data.userId !== currentUserId) {
        //         setTypingUsers((prev) => {
        //             if (data.isTyping) {
        //                 if (!prev.some((u) => u?.userId === data?.userId)) {
        //                     return [...prev, { userId: data?.userId, displayName: data?.displayName }];
        //                 }
        //                 return prev;
        //             } else {
        //                 return prev.filter((u) => u?.userId !== data?.userId);
        //             }
        //         });

        //         if (data.isTyping) {
        //             setTimeout(() => {
        //                 setTypingUsers((prev) => prev.filter((u) => u?.userId !== data?.userId));
        //             }, 5000);
        //         }
        //     }
        // };
        
        const handleReadReceipt = (data: { messageId: string; userId: string; displayName?: string; readAt: string; isReadByAll?: boolean }) => {
            console.log('[useChat] Incoming chat:read-receipt:', data);
            
            setRealtimeMessages((prev) => {
                const allSorted = allMessagesRef.current;
                const readMessageIndex = allSorted.findIndex(m => m.id === data.messageId);
                
                if (readMessageIndex === -1) {
                    console.log('[useChat] Read message not found in history:', data.messageId);
                    return prev;
                }

                // In most chat apps, reading a message implies reading all previous ones.
                // We update all messages up to this index that were sent by us and not yet marked read by this user.
                const newRealtimeUpdates: MessageResponse[] = [];
                let hasChanges = false;

                for (let i = 0; i <= readMessageIndex; i++) {
                    const m = allSorted[i];
                    // Only update messages sent by current user to see them as "read"
                    if (m.senderId === currentUserId && !m.readBy?.includes(data.userId)) {
                        const updated: MessageResponse = {
                            ...m,
                            readBy: [...(m.readBy || []), data.userId],
                            readByInfo: {
                                ...m.readByInfo,
                                readByUsers: [...(m.readByInfo?.readByUsers || []), { id: data.userId, displayName: data.displayName || 'Team Member' }],
                                isReadByAll: data.isReadByAll ?? true // In 1v1, it's definitely read by all now
                            }
                        };
                        newRealtimeUpdates.push(updated);
                        hasChanges = true;
                    } else if (m.id === data.messageId && m.readByInfo?.isReadByAll !== data.isReadByAll) {
                        // Even if already read, update isReadByAll flag if backend sent it explicitly
                         const updated: MessageResponse = {
                            ...m,
                            readByInfo: {
                                ...m.readByInfo,
                                isReadByAll: data.isReadByAll ?? m.readByInfo?.isReadByAll
                            }
                        };
                        newRealtimeUpdates.push(updated);
                        hasChanges = true;
                    }
                }

                if (!hasChanges) return prev;

                // Merge updates into prev
                const updatedIds = new Set(newRealtimeUpdates.map(u => u.id));
                const filteredPrev = prev.filter(m => !updatedIds.has(m.id));
                return [...filteredPrev, ...newRealtimeUpdates];
            });
        };



        console.log('[useChat] Registering socket listeners for chatId:', chatId);
        socket.on('chat:message:new', handleNewMessage);
        socket.on('chat:message:updated', handleMessageUpdated);
        socket.on('chat:message:deleted', handleMessageDeleted);
        socket.on('chat:typing', handleTyping);
        socket.on('chat:delivered', handleDelivered);
        socket.on('chat:read-receipt', handleReadReceipt);

        return () => {
            socket.off('chat:message:new', handleNewMessage);
            socket.off('chat:message:updated', handleMessageUpdated);
            socket.off('chat:message:deleted', handleMessageDeleted);
            socket.off('chat:typing', handleTyping);
            socket.off('chat:delivered', handleDelivered);
            socket.off('chat:read-receipt', handleReadReceipt);
        };
    }, [socket, isConnected, chatId, currentUserId, handleTyping, markAsRead]);

    // Send message via WebSocket
    const sendMessage = useCallback(
        async (body: string, attachments: string[] = [], replyToMessageId?: string) => {
            if (!socket || !isConnected || !chatId) {
                console.warn('[useChat] Send message failed: disconnected or no chatId');
                toast.error('Cannot send message', { description: 'Not connected to chat' });
                return;
            }

            const clientId = `${currentUserId}-${Date.now()}-${Math.random()}`;
            
            // Optimistic update
            const optimisticMessage: MessageResponse = {
                id: `temp-${clientId}`,
                chatId,
                senderId: currentUserId,
                sender: {
                    id: currentUserId,
                    displayName: 'You',
                    email: '',
                    avatarUrl: null
                },
                body,
                attachments,
                deliveredTo: [],
                readBy: [],
                readByInfo: {
                    readByUsers: [],
                    isReadByAll: false
                },
                clientId,
                replyToMessageId,
                isEdited: false,
                editedAt: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            setRealtimeMessages((prev) => [...prev, optimisticMessage]);

            const payload = {
                chatId,
                message: {
                    body,
                    attachments,
                    replyToMessageId,
                    clientId,
                },
            };
            
            // console.log('[useChat] Emitting chat:message:', payload);
            socket.emit(
                'chat:message',
                payload,
                (response: { status: string; message?: MessageResponse; error?: string }) => {
                    // console.log('[useChat] chat:message emit ACK:', response);
                    if (response.status === 'ok' && response.message) {
                        // console.log('[useChat] Message acknowledged. Server ID:', response.message.id);
                        setRealtimeMessages((prev) => 
                            prev.map(m => m.clientId === clientId ? response.message! : m)
                        );
                    } else if (response.error) {
                        console.error('[useChat] Message send failed:', response.error);
                        toast.error('Failed to send message', { description: response.error });
                        // Mark as failed in UI for potential retry
                        setRealtimeMessages((prev) => 
                            prev.map(m => m.clientId === clientId ? { ...m, metadata: { ...m.metadata, failed: true } } : m)
                        );
                    }
                }
            );
        },
        [socket, isConnected, chatId, currentUserId]
    );

    const startTyping = useCallback(() => {
        if (!socket || !isConnected || !chatId) return;

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // console.log('[useChat] Sending chat:typing:start');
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

        // console.log('[useChat] Sending chat:typing:stop');
        socket.emit('chat:typing:stop', { chatId });
    }, [socket, isConnected, chatId]);


    return {
        messages,
        setMessages: setRealtimeMessages, // Backward compat
        typingUsers,
        isSubscribed,
        isConnected,
        isFetchingMessages,
        isLoading,
        hasMore,
        loadMore,
        sendMessage,
        startTyping,
        stopTyping,
        markAsRead,
    };
}
