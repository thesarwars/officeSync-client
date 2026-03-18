/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useRef, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { Socket } from 'socket.io-client';
import { AppDispatch } from '@/lib/store';
import { toast } from 'sonner';
import { MessageResponse } from '@/types/chatType/messageType';
import { 
    useEditMessageMutation, 
    useDeleteMessageMutation 
} from '@/lib/api/chatApi';
import { useChatMessages } from './chat/useChatMessages';
import { useChatSocket } from './chat/useChatSocket';
import { useChatOptimistic } from './chat/useChatOptimistic';
import { 
    updateChatMessagesCache, 
    updateMessageMetadataInCache,
    removeMessageFromCache
} from '@/lib/utils/RtkQueryChatCacheUpdate';

export function useChat({ chatId, currentUserId, socket, isConnected }: {
    chatId: string | null;
    currentUserId: string;
    socket: Socket | null;
    isConnected: boolean;
}) {
    const dispatch = useDispatch<AppDispatch>();
    const fileRegistry = useRef<Map<string, File>>(new Map());

    // useChatMessages handles state, pagination and memoization derived from RTK cache
    const {
        messages,
        allMessagesRef,
        isFetchingMessages,
        isLoading,
        hasMore,
        loadMore,
        removeMessage
    } = useChatMessages(chatId);

    // useChatSocket handles connection, listeners and typing (patches cache directly)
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
        currentUserId
    });

    const {
        editMessage,
        deleteMessage
    } = useChatOptimistic({
        chatId
    });

    const [editMessageMutation] = useEditMessageMutation();
    const [deleteMessageMutation] = useDeleteMessageMutation();

    const sendMessage = useCallback(
        async (body: string, files: File[] = [], replyToMessageId?: string) => {
            if (!socket || !isConnected || !chatId) {
                toast.error('Cannot send message', { description: 'Not connected to chat.' });
                return null;
            }

            const clientId = `${currentUserId}-${Date.now()}-${Math.random()}`;
            
            // Create initial optimistic metadata for files (store actual files in registry)
            const uploadingFiles = files.map((file, index) => {
                const pendingId = `pending-${clientId}-${index}`;
                fileRegistry.current.set(pendingId, file);
                return {
                    id: pendingId,
                    name: file.name,
                    type: file.type,
                    status: 'uploading' as const,
                    progress: 0
                };
            });

            // Optimistic message
            const optimisticMessage: MessageResponse = {
                id: clientId, // Temporary ID
                chatId,
                senderId: currentUserId,
                sender: {
                    id: currentUserId,
                    displayName: 'You',
                    email: '',
                    avatarUrl: null
                },
                body,
                attachments: [], 
                deliveredTo: [],
                readBy: [],
                readByInfo: {
                    readByUsers: [],
                    isReadByAll: false
                },
                clientId,
                replyToMessageId: replyToMessageId || null,
                isEdited: false,
                editedAt: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                metadata: {
                    uploadingFiles,
                    isPending: files.length > 0,
                    isOptimistic: true
                }
            };

            // Patch RTK cache immediately
            updateChatMessagesCache(dispatch, chatId, optimisticMessage);

            if (files.length === 0) {
                    socket.emit('chat:message', {
                    chatId,
                    message: { body, clientId, replyToMessageId }
                }, (ack: { status: string; error?: string }) => {
                    if (ack?.status !== 'ok') {
                        updateMessageMetadataInCache(dispatch, chatId, clientId, { failed: true });
                    }
                });
            }
            
            return clientId;
        },
        [socket, isConnected, chatId, currentUserId, dispatch]
    );

    // Triggered when uploads are done
    const finalizeMessage = useCallback((clientId: string, attachmentIds: string[]) => {
        const msg = allMessagesRef.current.find(m => m?.clientId === clientId);
        if (!msg || !chatId) return;

        socket?.emit('chat:message', {
            chatId,
            message: {
                body: msg.body,
                attachments: attachmentIds,
                clientId,
                replyToMessageId: msg.replyToMessageId
            }
        });

        updateMessageMetadataInCache(dispatch, chatId, clientId, { isPending: false });
    }, [socket, chatId, allMessagesRef, dispatch]);

    const updateMessageMetadata = useCallback((clientId: string, metadataUpdates: any) => {
        if (chatId) {
            updateMessageMetadataInCache(dispatch, chatId, clientId, metadataUpdates);
        }
    }, [chatId, dispatch]);

    const handleEditMessage = useCallback((messageId: string, newBody: string, attachments?: any[]) => {
        return editMessage(messageId, newBody, attachments, editMessageMutation);
    }, [editMessage, editMessageMutation]);

    const handleDeleteMessage = useCallback((messageId: string) => {
        return deleteMessage(messageId, deleteMessageMutation);
    }, [deleteMessage, deleteMessageMutation]);

    const getFileFromRegistry = useCallback((pendingId: string) => {
        return fileRegistry.current.get(pendingId);
    }, []);

    const handleRemoveMessage = useCallback((messageId: string) => {
        if (!chatId) return;
        // 1. Update local filter for immediate response
        removeMessage(messageId);
        // 2. Permanently remove from RTK cache
        removeMessageFromCache(dispatch, chatId, messageId);
    }, [chatId, dispatch, removeMessage]);

    return useMemo(() => ({
        messages,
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
        editMessage: handleEditMessage,
        deleteMessage: handleDeleteMessage,
        startTyping,
        stopTyping,
        markAsRead,
        markAsDelivered,
        removeMessage: handleRemoveMessage,
        allMessagesRef,
        getFileFromRegistry
    }), [
        messages,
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
        handleEditMessage,
        handleDeleteMessage,
        startTyping,
        stopTyping,
        markAsRead,
        markAsDelivered,
        handleRemoveMessage,
        getFileFromRegistry,
        allMessagesRef
    ]);
}
