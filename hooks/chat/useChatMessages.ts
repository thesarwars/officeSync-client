'use client';

import { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { MessageResponse } from '@/types/chatType/messageType';
import { useGetChatMessagesQuery } from '@/lib/api/chatApi';

export function useChatMessages(chatId: string | null) {
    const [realtimeMessages, setRealtimeMessages] = useState<MessageResponse[]>([]);
    const [historicalMessages, setHistoricalMessages] = useState<MessageResponse[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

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
    const { data: initialMessagesData, isFetching: isFetchingMessages, isLoading, error } = useGetChatMessagesQuery(
        { id: chatId as string, params: { page, limit: 40 } },
        { skip: !chatId }
    );

    // Stop infinite loop if error occurs (e.g. 403)
    const [prevError, setPrevError] = useState<unknown>(null);
    if (error && error !== prevError) {
        setPrevError(error);
        if (hasMore) setHasMore(false);
    }
    // Also reset error state when chatId changes
    if (chatId !== prevChatId && prevError !== null) {
        setPrevError(null);
    }

    // Process paginated data during render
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

    // Consolidate messages using useMemo
    const messages = useMemo(() => {
        const combined = [...realtimeMessages, ...historicalMessages];
        if (combined.length === 0) return [];

        const seenIds = new Set<string>();
        const seenClientIds = new Set<string>();
        
        return combined
            .sort((a, b) => {
                const aIsTemp = a.id.startsWith('temp-');
                const bIsTemp = b.id.startsWith('temp-');
                if (aIsTemp !== bIsTemp) return aIsTemp ? 1 : -1;
                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            })
            .filter((m) => {
                if (!m?.id) return false;
                if (seenIds.has(m.id)) return false;
                if (m.clientId && seenClientIds.has(m.clientId)) return false;
                
                seenIds.add(m.id);
                if (m.clientId) seenClientIds.add(m.clientId);
                return true;
            })
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }, [historicalMessages, realtimeMessages]);

    const allMessagesRef = useRef<MessageResponse[]>([]);
    useEffect(() => {
        allMessagesRef.current = messages;
    }, [messages]);

    return {
        messages,
        allMessagesRef,
        realtimeMessages,
        setRealtimeMessages,
        historicalMessages,
        setHistoricalMessages,
        isFetchingMessages,
        isLoading,
        hasMore,
        loadMore
    };
}
