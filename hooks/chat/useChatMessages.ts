'use client';

import { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { MessageResponse } from '@/types/chatType/messageType';
import { useGetChatMessagesQuery } from '@/lib/api/chatApi';

export function useChatMessages(chatId: string | null) {
    const [page, setPage] = useState(1);
    const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());

    // Reset page and hasMore when chatId changes
    const [prevChatId, setPrevChatId] = useState(chatId);
    if (chatId !== prevChatId) {
        setPrevChatId(chatId);
        setPage(1);
        setDeletedIds(new Set());
    }

    // Fetch messages - RTK Query handles merging and cache keying (SSOT)
    const { 
        data: messagesData, 
        isFetching: isFetchingMessages, 
        isLoading 
    } = useGetChatMessagesQuery(
        { id: chatId as string, params: { page, limit: 40 } },
        { skip: !chatId }
    );

    // Derived state for messages
    const messages = useMemo(() => {
        const rawMessages = (messagesData?.messages || messagesData?.data || []) as MessageResponse[];
        
        // Filter out deleted messages and sort by creation time
        return rawMessages
            .filter(m => !deletedIds.has(m?.id) && (!m?.clientId || !deletedIds.has(m.clientId)))
            .sort((a, b) => {
                const aTime = new Date(a?.createdAt).getTime();
                const bTime = new Date(b?.createdAt).getTime();
                
                if (aTime !== bTime) return aTime - bTime;
                return (a?.id || a?.clientId || '').localeCompare(b?.id || b?.clientId || '');
            });
    }, [messagesData, deletedIds]);

    // Derived hasMore status
    const hasMore = useMemo(() => {
        if (!messagesData) return true;
        const total = messagesData?.total || 0;
        const currentCount = (messagesData?.messages || messagesData?.data || []).length;
        return currentCount < total;
    }, [messagesData]);

    const loadMore = useCallback(() => {
        if (!isFetchingMessages && hasMore) {
            setPage(prev => prev + 1);
        }
    }, [isFetchingMessages, hasMore]);

    const removeMessage = useCallback((messageId: string) => {
        setDeletedIds(prev => {
            const next = new Set(prev);
            next.add(messageId);
            return next;
        });
    }, []);

    const allMessagesRef = useRef<MessageResponse[]>([]);
    useEffect(() => {
        allMessagesRef.current = messages;
    }, [messages]);

    return useMemo(() => ({
        messages,
        allMessagesRef,
        isFetchingMessages,
        isLoading,
        hasMore,
        loadMore,
        removeMessage,
        // Placeholders for backward compatibility during transition if needed
        realtimeMessages: [],
        setRealtimeMessages: () => {},
        historicalMessages: [],
        setHistoricalMessages: () => {}
    }), [
        messages,
        isFetchingMessages,
        isLoading,
        hasMore,
        loadMore,
        removeMessage
    ]);
}
