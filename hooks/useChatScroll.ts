import { useEffect, useRef, useState, useCallback, useLayoutEffect } from 'react';

interface UseChatScrollProps {
    chatContainerRef: React.RefObject<HTMLDivElement | null>;
    messagesEndRef: React.RefObject<HTMLDivElement | null>;
    messages: { id: string; createdAt: string }[];
    chatId: string | null;
}

export function useChatScroll({
    chatContainerRef,
    messagesEndRef,
    messages,
    chatId,
}: UseChatScrollProps) {
    const [showNewMessageIndicator, setShowNewMessageIndicator] = useState(false);
    const isInitialLoadRef = useRef(true);
    
    const lastScrollHeightRef = useRef<number>(0);
    const lastMessageCountRef = useRef<number>(messages.length);
    const newestMessageIdRef = useRef<string | null>(messages[messages.length - 1]?.id || null);

    const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior });
            // Defer state update to avoid "setState in effect" warning
            requestAnimationFrame(() => {
                setShowNewMessageIndicator(false);
            });
        }
    }, [messagesEndRef]);

    // Monitor scroll position to hide indicator if user manually scrolls down
    useEffect(() => {
        const container = chatContainerRef.current;
        if (!container) return;

        const handleScroll = () => {
            const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 100;
            if (isNearBottom) {
                setShowNewMessageIndicator(false);
            }
        };

        container.addEventListener('scroll', handleScroll);
        return () => container.removeEventListener('scroll', handleScroll);
    }, [chatContainerRef]);

    useLayoutEffect(() => {
        const container = chatContainerRef.current;
        if (!container || !chatId) return;

        // 1. Initial Load: Scroll to bottom immediately
        if (isInitialLoadRef.current && messages.length > 0) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'instant' });
            isInitialLoadRef.current = false;
            lastMessageCountRef.current = messages.length;
            lastScrollHeightRef.current = container.scrollHeight;
            return;
        }

        // 2. Data changed logic
        if (messages.length !== lastMessageCountRef.current) {
            const hasMoreMessages = messages.length > lastMessageCountRef.current;
            
            if (hasMoreMessages) {
                // Determine if messages were prepended (history) or appended (new)
                const currentNewestMsgId = messages[messages.length - 1]?.id || null;
                
                // If the newest message ID is the same as before, it means messages were added to the TOP (prepend)
                const isPrepend = lastMessageCountRef.current > 0 && currentNewestMsgId === newestMessageIdRef.current;

                if (isPrepend) {
                    // Prepend/Pagination maintenance
                    // Only adjust manually if the browser didn't handle it via scroll-anchoring
                    // However, many browsers still struggle with prepend anchoring in overflow containers
                    const scrollDiff = container.scrollHeight - lastScrollHeightRef.current;
                    if (scrollDiff > 0) {
                        container.scrollTop = container.scrollTop + scrollDiff;
                    }
                } else {
                    // Append/New Message logic
                    const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 200;
                    
                    if (isNearBottom) {
                        scrollToBottom('smooth');
                    } else {
                        // Use requestAnimationFrame to avoid "setState in effect" warning
                        requestAnimationFrame(() => {
                            setShowNewMessageIndicator(true);
                        });
                    }
                }
            }
            
            lastMessageCountRef.current = messages.length;
            lastScrollHeightRef.current = container.scrollHeight;
            newestMessageIdRef.current = messages[messages.length - 1]?.id || null;
        } else {
            // Keep scroll height updated even if message count didn't change (e.g. content updates like attachments loading)
            // If we are at the bottom, stay at the bottom
            const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 100;
            if (isNearBottom && container.scrollHeight > lastScrollHeightRef.current) {
                messagesEndRef.current?.scrollIntoView({ behavior: 'instant' });
            }
            lastScrollHeightRef.current = container.scrollHeight;
            newestMessageIdRef.current = messages[messages.length - 1]?.id || null;
        }
    }, [messages, chatId, scrollToBottom, chatContainerRef, messagesEndRef]);

    // Use ResizeObserver to handle content height changes (like images loading)
    useEffect(() => {
        const container = chatContainerRef.current;
        if (!container) return;

        const resizeObserver = new ResizeObserver(() => {
            const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 100;
            
            // If we were at the bottom before Resize, stay at the bottom
            if (isNearBottom && container.scrollHeight > lastScrollHeightRef.current) {
                messagesEndRef.current?.scrollIntoView({ behavior: 'instant' });
            }
            lastScrollHeightRef.current = container.scrollHeight;
        });

        resizeObserver.observe(container);
        return () => resizeObserver.disconnect();
    }, [chatContainerRef, messagesEndRef]);

    return {
        showNewMessageIndicator,
        scrollToBottom,
    };
}
