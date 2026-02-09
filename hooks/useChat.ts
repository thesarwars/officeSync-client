'use client';

import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { toast } from 'sonner';
import { MessageResponse, TypingUser } from '@/types/chatType/messageType';
import { useGetChatMessagesQuery } from '@/lib/api/chatApi';

export function useChat(chatId: string | null, currentUserId: string) {
    const { socket, isConnected } = useSocketContext();
    const [realtimeMessages, setRealtimeMessages] = useState<MessageResponse[]>([]);
    const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
    const [isSubscribed, setIsSubscribed] = useState(false);

    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
     const remoteTypingTimersRef = useRef<Record<string, NodeJS.Timeout>>({});

    // Fetch initial messages
    const { data: initialMessagesData, isFetching: isFetchingMessages } = useGetChatMessagesQuery(
        { id: chatId as string },
        { skip: !chatId }
    );


 useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);          
            Object.values(remoteTypingTimersRef.current).forEach(clearTimeout);
            remoteTypingTimersRef.current = {};
        };
    }, []);


    // Consolidate messages using useMemo
    const messages = useMemo(() => {
        const history = (
            Array.isArray(initialMessagesData) 
                ? initialMessagesData 
                : (initialMessagesData?.messages || initialMessagesData?.data || [])
        ) as MessageResponse[];

        const combined = [...history, ...realtimeMessages];
        if (combined.length === 0) return [];

        const seen = new Set<string>();
        return combined
            .filter((m) => {
                if (!m?.id || seen.has(m.id)) return false;
                seen.add(m.id);
                return true;
            })
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }, [initialMessagesData, realtimeMessages]);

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
            console.log('[useChat] chat:subscribe ACK:', response);
            if (response.status === 'subscribed' || response.status === 'ok') {
                console.log('[useChat] Chat subscription active for:', chatId);
                setIsSubscribed(true);
            } else if (response.error) {
                console.error('[useChat] Chat subscription error:', response.error);
                toast.error('Failed to join chat', { description: response.error });
            }
        });

        socket.emit('chat:window:open', { chatId });

        return () => {
            console.log('[useChat] Unsubscribing from room:', chatId);
            socket.emit('chat:unsubscribe', { chatId });
            socket.emit('chat:window:close', { chatId });
            setIsSubscribed(false);
            setRealtimeMessages([]);
        };
    }, [socket, isConnected, chatId]);

    const handleTyping = useCallback((data: { chatId: string; userId: string; displayName: string; isTyping: boolean }) => {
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
            console.log('[useChat] Incoming chat:message:new:', message);
            if (message.chatId === chatId) {
                setRealtimeMessages((prev) => {
                    if (prev.some(m => m.id === message.id)) return prev;
                    return [...prev, message];
                });
            }
        };

        const handleMessageUpdated = (message: MessageResponse) => {
            console.log('[useChat] Incoming chat:message:updated:', message);
            if (message.chatId === chatId) {
                setRealtimeMessages((prev) =>
                    prev.map((m) => (m.id === message?.id ? message : m))
                );
            }
        };

        const handleMessageDeleted = (data: { messageId: string; chatId: string }) => {
            console.log('[useChat] Incoming chat:message:deleted:', data);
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
        
        const handleReadReceipt = (data: { messageId: string; userId: string; displayName?: string; readAt: string }) => {
            console.log('[useChat] Incoming chat:read-receipt:', data);
            setRealtimeMessages((prev) =>
                prev.map((m) => {
                    if (m?.id === data.messageId) {
                        const alreadyRead = m?.readBy?.includes(data.userId);
                        if (alreadyRead) return m;
                        
                        return {
                            ...m,
                            readBy: [...m.readBy, data.userId],
                            readByInfo: {
                                ...m.readByInfo,
                                readByUsers: [...m.readByInfo.readByUsers, { id: data.userId, displayName: data.displayName || 'Team Member' }],
                            },
                        };
                    }
                    return m;
                })
            );
        };

        socket.on('chat:message:new', handleNewMessage);
        socket.on('chat:message:updated', handleMessageUpdated);
        socket.on('chat:message:deleted', handleMessageDeleted);
        socket.on('chat:typing', handleTyping);
        socket.on('chat:read-receipt', handleReadReceipt);

        return () => {
            socket.off('chat:message:new', handleNewMessage);
            socket.off('chat:message:updated', handleMessageUpdated);
            socket.off('chat:message:deleted', handleMessageDeleted);
            socket.off('chat:typing', handleTyping);
            socket.off('chat:read-receipt', handleReadReceipt);
        };
    }, [socket, isConnected, chatId, currentUserId, handleTyping]);

    // Send message via WebSocket
    const sendMessage = useCallback(
        async (body: string, attachments: string[] = [], replyToMessageId?: string) => {
            if (!socket || !isConnected || !chatId) {
                console.warn('[useChat] Send message failed: disconnected or no chatId');
                toast.error('Cannot send message', { description: 'Not connected to chat' });
                return;
            }

            const clientId = `${currentUserId}-${Date.now()}-${Math.random()}`;
            const payload = {
                chatId,
                message: {
                    body,
                    attachments,
                    replyToMessageId,
                    clientId,
                },
            };
            
            console.log('[useChat] Emitting chat:message:', payload);
            socket.emit(
                'chat:message',
                payload,
                (response: { status: string; message?: MessageResponse; error?: string }) => {
                    console.log('[useChat] chat:message emit ACK:', response);
                    if (response.status === 'ok' && response.message) {
                        console.log('[useChat] Message acknowledged. Server ID:', response.message.id);
                        // Manually inject if broadcast doesn't arrive for sender
                        setRealtimeMessages((prev) => {
                            if (prev.some(m => m.id === response.message?.id || (m.clientId === clientId))) return prev;
                            return [...prev, response.message!];
                        });
                    } else if (response.error) {
                        console.error('[useChat] Message send failed:', response.error);
                        toast.error('Failed to send message', { description: response.error });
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

        console.log('[useChat] Sending chat:typing:start');
        socket.emit('chat:typing:start', { chatId });

        typingTimeoutRef.current = setTimeout(() => {
            socket.emit('chat:typing:stop', { chatId });
        }, 3000);
    }, [socket, isConnected, chatId]);

    const stopTyping = useCallback(() => {
        if (!socket || !isConnected || !chatId) return;

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }

        console.log('[useChat] Sending chat:typing:stop');
        socket.emit('chat:typing:stop', { chatId });
    }, [socket, isConnected, chatId]);

    const markAsRead = useCallback(
        (messageId: string) => {
            if (!socket || !isConnected || !chatId) return;
            console.log('[useChat] Sending chat:read for:', messageId);
            socket.emit('chat:read', { chatId, messageId });
        },
        [socket, isConnected, chatId]
    );

    return {
        messages,
        setMessages: setRealtimeMessages, // Backward compat
        typingUsers,
        isSubscribed,
        isConnected,
        isFetchingMessages,
        sendMessage,
        startTyping,
        stopTyping,
        markAsRead,
    };
}
