/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useMemo } from 'react';
import { toast } from 'sonner';

interface UseChatOptimisticProps {
    chatId: string | null;
}

export function useChatOptimistic({
    chatId,
}: UseChatOptimisticProps) {
    // Simplified: Edit message now handled optimistically via RTK Query's onQueryStarted
    const editMessage = useCallback(async (
        messageId: string, 
        newBody: string, 
        attachments: string[] | undefined, 
        editMessageMutation: (arg: any) => { unwrap: () => Promise<any> }
    ) => {
        try {
            await editMessageMutation({ 
                chatId, 
                messageId, 
                data: {
                    body: newBody,
                    attachments: attachments || []
                } 
            }).unwrap();
            
            toast.success('Message updated');
            return null; // Success
        } catch (error) {
            console.error('[useChatOptimistic] Failed to edit message:', error);
            toast.error('Failed to update message', {
                description: 'Please try again.',
            });
            return { id: messageId, body: newBody }; // Return enough info to restore edit UI if needed
        }
    }, [chatId]);

    // Simplified: Delete message now handled optimistically via RTK Query's onQueryStarted
    const deleteMessage = useCallback(async (
        messageId: string, 
        deleteMessageMutation: (arg: any) => { unwrap: () => Promise<any> }
    ) => {
        try {
            await deleteMessageMutation({ chatId, messageId }).unwrap();
            toast.success('Message deleted');
        } catch (error) {
            console.error('[useChatOptimistic] Failed to delete message:', error);
            toast.error('Failed to delete message', {
                description: 'Please try again.',
            });
        }
    }, [chatId]);

    return useMemo(() => ({
        editMessage,
        deleteMessage
    }), [editMessage, deleteMessage]);
}
