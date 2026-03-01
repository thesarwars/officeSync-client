'use client';

import { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import { MessageResponse } from '@/types/chatType/messageType';
import { useGetChatMessagesQuery } from '@/lib/api/chatApi';

export function useChatMessages(chatId: string | null) {
    const [realtimeMessages, setRealtimeMessages] = useState<MessageResponse[]>([]);
    const [historicalMessages, setHistoricalMessages] = useState<MessageResponse[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());

    // Reset state during render when chatId changes
    const [prevChatId, setPrevChatId] = useState(chatId);
    if (chatId !== prevChatId) {
        setPrevChatId(chatId);
        setPage(1);
        setHasMore(true);
        setHistoricalMessages([]);
        setRealtimeMessages([]);
        setDeletedIds(new Set());
    }

    const removeMessage = useCallback((messageId: string) => {
        setDeletedIds(prev => {
            const next = new Set(prev);
            next.add(messageId);
            return next;
        });
    }, []);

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
                const map = new Map(prev?.map(m => [m?.id, m]));
                let hasChanges = false;
                
                newMessages.forEach(m => {
                    const existing = map.get(m?.id);
                    // if (!existing || JSON.stringify(existing) !== JSON.stringify(m)) {
                    //     map.set(m?.id, m);
                    //     hasChanges = true;
                    // }
                    if (!existing || existing.updatedAt !== m.updatedAt) {
                        map.set(m?.id, m);
                        hasChanges = true;
                    }
                });
                
                if (!hasChanges) return prev;
                return Array.from(map.values());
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
        const idMap = new Map<string, MessageResponse>();
        const clientIdMap = new Map<string, MessageResponse>();

        const addMessage = (m: MessageResponse) => {
            if (!m) return;
            // Check if we already have this message by ID or ClientID
            const existing = (m?.id && idMap.get(m?.id)) || (m?.clientId && clientIdMap.get(m?.clientId));
            
            // Merge: preserve fields from existing, but overwrite with new data
            // const merged = existing ? { ...existing, ...m } : m;
            
            // if (merged?.id) idMap.set(merged?.id, merged);
            // if (merged.clientId) clientIdMap.set(merged.clientId, merged);
            if (!existing || existing.updatedAt !== m.updatedAt) {
                const merged = existing ? { ...existing, ...m } : m;
                if (merged?.id) idMap.set(merged?.id, merged);
                if (merged.clientId) clientIdMap.set(merged.clientId, merged);
            }
        };

        // Process historical first, then realtime to allow overwriting/merging
        historicalMessages.forEach(addMessage);
        realtimeMessages.forEach(addMessage);

        // Deduplicate object references using a Set
        const uniqueMessages = new Set<MessageResponse>([
            ...idMap.values(),
            ...clientIdMap.values()
        ]);

        return Array.from(uniqueMessages)
            .filter(m => !deletedIds.has(m?.id) && (!m?.clientId || !deletedIds.has(m.clientId)))
            .sort((a, b) => {
                const aTime = new Date(a?.createdAt).getTime();
                const bTime = new Date(b?.createdAt).getTime();
                
                if (aTime === bTime) {
                    return (a?.clientId || a?.id || '').localeCompare(b?.clientId || b?.id || '');
                }
                return aTime - bTime;
            });
    }, [historicalMessages, realtimeMessages, deletedIds]);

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
        loadMore,
        removeMessage
    };
}
