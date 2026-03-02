/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useCallback } from 'react';
import { toast } from 'sonner';
import { MessageResponse } from '@/types/chatType/messageType';

interface UseChatOptimisticProps {
    chatId: string | null;
    allMessagesRef: React.RefObject<MessageResponse[]>;
    setRealtimeMessages: React.Dispatch<React.SetStateAction<MessageResponse[]>>;
    removeMessage: (messageId: string) => void;
}

export function useChatOptimistic({
    chatId,
    allMessagesRef,
    setRealtimeMessages,
    removeMessage
}: UseChatOptimisticProps) {
    // Optimistic edit message
    const editMessage = useCallback(async (
        messageId: string, 
        newBody: string, 
        attachments: string[] | undefined, 
        editMessageMutation: any
    ) => {
        // Find the original message
        const originalMessage = allMessagesRef.current.find(m => m?.id === messageId);
        if (!originalMessage) {
            console.warn('[useChatOptimistic] editMessage: message not found:', messageId);
            toast.error('Message not found', { description: 'Please try again.' });
            return;
        }

        // Optimistically update the message
        // If it's in realtimeMessages, it'll be updated; if it's in historical, 
        // it'll be ADDED to realtimeMessages and thus OVERWRITE historical in the merging logic.
        const updatedMessage = { 
            ...originalMessage, 
            body: newBody, 
            attachments: attachments || originalMessage.attachments,
            isEdited: true, 
            editedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString() 
        };

        setRealtimeMessages(prev => {
            const exists = prev.some(m => m?.id === messageId);
            if (exists) {
                return prev.map(m => m?.id === messageId ? updatedMessage : m);
            }
            return [...prev, updatedMessage];
        });

        try {
            await editMessageMutation({ 
                chatId, 
                messageId, 
                data: {
                    body: newBody,
                    attachments: attachments || originalMessage.attachments
                } 
            }).unwrap();
            
            toast.success('Message updated');
            return null; // Success
        } catch (error) {
            console.error('[useChatOptimistic] Failed to edit message:', error);
            
            // Rollback on failure
            setRealtimeMessages(prev => prev?.map(m => 
                m?.id === messageId ? originalMessage : m
            ));
            
            toast.error('Failed to update message', {
                description: 'Please try again.',
            });
            
            // Return the original message to allow re-editing
            return originalMessage;
        }
    }, [chatId, allMessagesRef, setRealtimeMessages]);

    // Optimistic delete message
    const deleteMessage = useCallback(async (
        messageId: string, 
        deleteMessageMutation: any
    ) => {
        const originalMessage = allMessagesRef.current.find(m => m?.id === messageId);
        if (!originalMessage) {
            console.warn('[useChatOptimistic] deleteMessage: message not found:', messageId);
            toast.error('Message not found', { description: 'Please try again.' });
            return;
        }

        // Optimistically remove the message
        removeMessage(messageId);
        setRealtimeMessages(prev => prev?.filter(m => m?.id !== messageId));

        try {
            await deleteMessageMutation({ chatId, messageId }).unwrap();
            toast.success('Message deleted');
        } catch (error) {
            console.error('[useChatOptimistic] Failed to delete message:', error);
            
            // Rollback on failure - restore the message
            setRealtimeMessages(prev => {
                const messages = [...prev, originalMessage];
                return messages?.sort((a, b) => 
                    new Date(a?.createdAt).getTime() - new Date(b?.createdAt).getTime()
                );
            });
            
            toast.error('Failed to delete message', {
                description: 'Please try again.',
            });
        }
    }, [chatId, allMessagesRef, setRealtimeMessages, removeMessage]);

    return {
        editMessage,
        deleteMessage
    };
}
