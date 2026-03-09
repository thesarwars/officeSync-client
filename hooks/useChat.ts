/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useCallback } from 'react';
import { useSocketContext } from '@/providers/socket-provider';
import { toast } from 'sonner';
import { MessageResponse } from '@/types/chatType/messageType';
import { useChatMessages } from './chat/useChatMessages';
import { useChatSocket } from './chat/useChatSocket';
import { useChatOptimistic } from './chat/useChatOptimistic';
import { isSocketConnected, getSocket } from '@/lib/socket';
import Cookies from 'js-cookie';

export function useChat(chatId: string | null, currentUserId: string) {
    const { socket, isConnected } = useSocketContext();

    // useChatMessages handles state, pagination and memoization
    const {
        messages,
        allMessagesRef,
        setRealtimeMessages,
        isFetchingMessages,
        isLoading,
        hasMore,
        loadMore,
        removeMessage
    } = useChatMessages(chatId);

    // useChatSocket handles connection, listeners and typing
    const {
        typingUsers,
        isSubscribed,
        startTyping,
        stopTyping,
        markAsRead,
        markAsDelivered
    } = useChatSocket({
        socket,
        isConnected,
        chatId,
        currentUserId,
        allMessagesRef,
        setRealtimeMessages,
        removeMessage
    });

    const {
        editMessage,
        deleteMessage
    } = useChatOptimistic({
        chatId,
        allMessagesRef,
        setRealtimeMessages,
        removeMessage
    });

    /**
     * Helper to emit chat:message event.
     * Declared BEFORE sendMessage to avoid hoisting/access-before-declaration issues.
     */
    const emitSocketMessage = useCallback((body: string, attachments: string[], clientId: string, replyToMessageId?: string) => {
        // Always try to get the latest socket if the one from context is disconnected
        let activeSocket = socket;
        if (!activeSocket || !activeSocket.connected) {
            const token = Cookies.get('accessToken');
            if (token) activeSocket = getSocket(token);
        }

        if (!activeSocket || !chatId) return;

        const payload = {
            chatId,
            message: {
                body,
                attachments,
                replyToMessageId,
                clientId,
            },
        };
        
        activeSocket.emit(
            'chat:message',
            payload,
            (response: { status: string; message?: MessageResponse; error?: string }) => {
                if (response.status === 'ok' && response.message) {
                    setRealtimeMessages((prev) => 
                        prev.map(m => m.clientId === clientId ? response.message! : m)
                    );
                } else if (response.error) {
                    console.error('[useChat] Message send failed:', response.error);
                    toast.error('Failed to send message', { description: response.error });
                    setRealtimeMessages((prev) => 
                        prev.map(m => m.clientId === clientId ? { ...m, metadata: { ...m.metadata, failed: true, isPending: false } } : m)
                    );
                }
            }
        );
    }, [socket, chatId, setRealtimeMessages]);

    // Send message via WebSocket with multi-stage upload flow
    const sendMessage = useCallback(
        async (body: string, files: File[] = [], replyToMessageId?: string) => {
            // Wait logic for transient disconnections (e.g., token refresh)
            let currentSocket = socket;
            let currentIsConnected = isConnected;

            if (!currentSocket || !currentIsConnected) {
                console.log('[useChat] Socket disconnected, waiting for reconnection up to 2s...');
                for (let i = 0; i < 20; i++) { // 2 seconds total (20 * 100ms)
                    if (isSocketConnected()) {
                        const token = Cookies.get('accessToken');
                        if (token) {
                            currentSocket = getSocket(token);
                            currentIsConnected = true;
                            break;
                        }
                    }
                    await new Promise(resolve => setTimeout(resolve, 100));
                }
            }

            if (!currentSocket || !currentIsConnected || !chatId) {
                console.warn('[useChat] Send message failed: disconnected or no chatId');
                toast.error('Cannot send message', { description: 'Not connected to chat. please refresh the page' });
                return null;
            }

            const clientId = `${currentUserId}-${Date.now()}-${Math.random()}`;
            
            // Create initial optimistic metadata for files
            const uploadingFiles = files.map((file, index) => ({
                id: `pending-${clientId}-${index}`,
                name: file.name,
                type: file.type,
                status: 'uploading' as 'uploading' | 'uploaded' | 'failed',
                progress: 0,
                fileObj: file // Keep reference for retry
            }));

            // Optimistic message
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
                attachments: [], // Empty initially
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
                updatedAt: new Date().toISOString(),
                metadata: {
                    uploadingFiles,
                    isPending: files.length > 0
                }
            };

            setRealtimeMessages((prev) => [...prev, optimisticMessage]);

            if (files.length === 0) {
                // No files, just send message
                emitSocketMessage(body, [], clientId, replyToMessageId);
            }
            
            return clientId;
        },
        [socket, isConnected, chatId, currentUserId, setRealtimeMessages, emitSocketMessage]
    );

    // Triggered when uploads are done
    const finalizeMessage = useCallback((clientId: string, attachmentIds: string[]) => {
        // Find message by clientId to get body and other properties
        const msg = allMessagesRef.current.find(m => m?.clientId === clientId);
        if (!msg) {
            console.warn('[useChat] finalizeMessage: message not found for clientId:', clientId);
            return;
        }

        // Trigger socket send OUTSIDE state setter
        emitSocketMessage(msg.body, attachmentIds, clientId, msg.replyToMessageId || undefined);

        // Update local state to reflect final state
        setRealtimeMessages(prev => prev.map(m => 
            m?.clientId === clientId 
                ? { ...m, attachments: attachmentIds, updatedAt: new Date().toISOString(), metadata: { ...m.metadata, isPending: false } } 
                : m
        ));
    }, [emitSocketMessage, setRealtimeMessages, allMessagesRef]);

    const updateMessageMetadata = useCallback((clientId: string, metadataUpdates: any) => {
        setRealtimeMessages(prev => prev.map(m => {
            if (m?.clientId !== clientId) return m;

            // Handle functional updates for individual metadata keys if provided
            const updatedMetadata = { ...m.metadata };
            Object.keys(metadataUpdates).forEach(key => {
                const update = metadataUpdates[key];
                if (typeof update === 'function') {
                    // Pass the previous value of THIS metadata key to the function
                    updatedMetadata[key] = update(updatedMetadata[key]);
                } else {
                    updatedMetadata[key] = update;
                }
            });

            return { ...m, metadata: updatedMetadata, updatedAt: new Date().toISOString() };
        }));
    }, [setRealtimeMessages]);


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
        finalizeMessage,
        updateMessageMetadata,
        editMessage,
        deleteMessage,
        startTyping,
        stopTyping,
        markAsRead,
        markAsDelivered,
        removeMessage,
        allMessagesRef
    };
}
