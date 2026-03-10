/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import ChatSVGComponent from "@/public/assets/dashboard-svg/Chat";
import { ChatDropdown } from "../chat/ChatDropdown";
import { IconButton } from "./IconButton";
import { useGetChatsQuery, useGetTotalUnreadCountQuery, useLazyGetChatByIdQuery } from "@/lib/api/chatApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { useSocketContext } from "@/providers/socket-provider";
import { useChatManagerContext } from "../chat/ChatManagerContext";
import useDebounce from "@/hooks/useDebounce";

import { Chat, ChatParticipant } from "@/types/chatType/chatType";

interface ChatActionProps {
    onOpenChat: (chatId: string, participant?: ChatParticipant) => void;
}

const CHAT_LIMIT = 20;

export const ChatAction = ({ onOpenChat }: ChatActionProps) => {
    // console.log("ChatAction rendering");
    const currentUser = useSelector((state: RootState) => state.user.user);
    const [isChatDropdownOpen, setIsChatDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState<"chats" | "members">("chats");
    const debouncedSearch = useDebounce(searchQuery, 500);
    const chatDropdownRef = useRef<HTMLDivElement>(null);

    const [chatPage, setChatPage] = useState(1);
    const [allChats, setAllChats] = useState<Chat[]>([]);
    const [prevSearch, setPrevSearch] = useState(debouncedSearch);
    const [isExhausted, setIsExhausted] = useState(false);
    const [chatToFetchId, setChatToFetchId] = useState<string | null>(null);

    const { socket, isConnected } = useSocketContext();
    const { chatWindows } = useChatManagerContext();
    const processedLazyIds = useRef<Set<string>>(new Set());

    // React 18+ Pattern: Adjusting state when a prop/debounced value changes during render
    if (debouncedSearch !== prevSearch) {
        setPrevSearch(debouncedSearch);
        setChatPage(1);
        setIsExhausted(false);
        setAllChats([]);
    }

    const { 
        data: chatsData,
        isFetching: isFetchingChats 
    } = useGetChatsQuery(
        { page: chatPage, limit: CHAT_LIMIT, search: debouncedSearch },
        { skip: activeTab !== "chats" || !isChatDropdownOpen }
    );
    const { 
        data: membersData,
        isFetching: isFetchingMembers 
    } = useGetMembersQuery(
        undefined,
        { skip: !isChatDropdownOpen }
    );

    const [triggerGetChatById, { data: newChatDetails }] = useLazyGetChatByIdQuery();

    // Detect data change during render and update state (Alternative to useEffect data sync)
    // We use a combination of the first chat's ID and total count for a stable check
    // V6: Robust Sync Key (Concatenated IDs + Total)
    const currentSyncKey = useMemo(() => {
        if (!chatsData?.chats) return null;
        // V15: Include lastMessage details to detect edits/unsends
        return `${chatsData.chats.map((c: Chat) => `${c.id}-${c.updatedAt}-${c.unreadCount}-${c.lastMessage?.id}-${c.lastMessage?.body?.length}`).join(",")}-${chatsData.total}`;
    }, [chatsData?.chats, chatsData?.total]);

    const [lastSyncKey, setLastSyncKey] = useState<string | null>(null);

    if (chatsData && currentSyncKey !== lastSyncKey) {
        setLastSyncKey(currentSyncKey);

        if (chatsData.chats && chatsData.chats.length > 0) {
            setAllChats((prev) => {
                const chatMap = new Map(prev.map((chat) => [chat.id, chat]));
                chatsData.chats.forEach((newChat: Chat) => {
                    const existing = chatMap.get(newChat.id);
                    
                    // Conflict-Resistant Merging
                    const isChatActive = chatWindows.some(w => w.memberId === newChat.id && !w.isMinimized) 
                                        && document.visibilityState === 'visible';
                    
                    const mergedChat = { 
                        ...newChat,
                        unreadCount: isChatActive ? 0 : newChat.unreadCount
                    };

                    if (existing) {
                        const localTime = new Date(existing.updatedAt).getTime();
                        const apiTime = new Date(newChat.updatedAt).getTime();
                        
                        // Overwrite if API is same OR newer, but if same, keep our merged version (which has 0 unread if active)
                        if (apiTime >= localTime) {
                            chatMap.set(newChat.id, mergedChat);
                        }
                    } else {
                        chatMap.set(newChat.id, mergedChat);
                    }
                });
                return Array.from(chatMap.values());
            });

            // Proactive exhaustion: if current fetch is less than limit, we're done
            if (chatsData.chats.length < CHAT_LIMIT && chatPage > 1) {
                setIsExhausted(true);
            }
        } else if (chatsData.chats && chatsData.chats.length === 0 && chatPage > 1) {
            setIsExhausted(true);
        }
    }

    // Handle arrival of lazy-fetched chat details for Scenario B
    if (newChatDetails && chatToFetchId === newChatDetails.id) {
        setChatToFetchId(null); // Reset trigger
        setAllChats((prev) => {
            const chatMap = new Map(prev.map((chat) => [chat.id, chat]));
            chatMap.set(newChatDetails.id, newChatDetails);
            return Array.from(chatMap.values());
        });
    }

    // Socket Listener for Hybrid Upsert
    useEffect(() => {
        if (!socket || !isConnected) return;

        const handleNewMessage = (payload: any) => {
            const chatId = payload?.chatId || payload?.payload?.chatId;
            const body = payload?.preview || payload?.payload?.preview || payload?.body || payload?.payload?.body;
            const updatedAt = payload?.timestamp || payload?.payload?.timestamp || new Date().toISOString();
            const senderId = payload?.senderId || payload?.payload?.senderId;

            if (chatId) {
                setAllChats((prev) => {
                    const existingChatIndex = prev.findIndex((c) => c.id === chatId);
                    
                    if (existingChatIndex !== -1) {
                        // Scenario A: Update existing chat
                        const updatedChats = [...prev];
                        const chat = { ...updatedChats[existingChatIndex] };
                        
                        // Intelligent Unread Logic (V7: Visibility-Aware)
                        // If the chat window is open and the tab is visible, we consider it read immediately.
                        const isChatActive = chatWindows.some(w => w.memberId === chatId && !w.isMinimized) 
                                            && document.visibilityState === 'visible';
                        
                        const shouldIncrementUnread = senderId !== currentUser?.id && !isChatActive;

                        const finalUnreadCount = shouldIncrementUnread ? (chat.unreadCount || 0) + 1 : 0;

                        updatedChats[existingChatIndex] = {
                            ...chat,
                            lastMessage: {
                                id: payload.messageId || payload.id || ('temp-' + Date.now().toString()),
                                body: body || '',
                                senderId: senderId || chat.lastMessage?.senderId || '',
                                createdAt: updatedAt,
                                senderName: payload.senderName || chat.lastMessage?.senderName || 'System'
                            },
                            updatedAt: updatedAt,
                            unreadCount: finalUnreadCount
                        };
                        return updatedChats;
                    } else {
                        // Scenario B: Chat not in list - trigger fetch (Only if not already fetching)
                        if (!processedLazyIds.current.has(chatId)) {
                            processedLazyIds.current.add(chatId);
                            setChatToFetchId(chatId);
                            triggerGetChatById(chatId);
                        }
                        return prev;
                    }
                });
            }
        };

        const handleNotification = (notification: any) => {
            if (notification.type === 'chat_message') {
                // Normalize notification payload to look like a message payload
                const payload = notification.payload;
                handleNewMessage(payload);
            }
        };

        const handleReadEvent = (data: any) => {
            const chatId = data.chatId || data.payload?.chatId;
            if (chatId) {
                setAllChats((prev) => {
                    const chatIndex = prev.findIndex((c) => c.id === chatId);
                    if (chatIndex !== -1) {
                        const updatedChats = [...prev];
                        updatedChats[chatIndex] = {
                            ...updatedChats[chatIndex],
                            unreadCount: 0
                        };
                        return updatedChats;
                    }
                    return prev;
                });
            }
        };

        const handleMessageUpdate = (updatedMessage: any) => {
            const chatId = updatedMessage.chatId || updatedMessage.payload?.chatId;
            const messageId = updatedMessage.id || updatedMessage.payload?.id;
            const content = updatedMessage.body || updatedMessage.payload?.body;

            if (chatId && messageId) {
                setAllChats((prev) => {
                    return prev.map((chat) => {
                        if (chat.id === chatId && chat.lastMessage?.id === messageId) {
                            return {
                                ...chat,
                                lastMessage: {
                                    ...chat.lastMessage,
                                    body: content
                                }
                            } as any;
                        }
                        return chat;
                    });
                });
            }
        };

        const handleMessageDelete = (data: any) => {
            const chatId = data.chatId || data.payload?.chatId;
            const messageId = data.messageId || data.payload?.messageId || data.id || data.payload?.id;

            if (chatId && messageId) {
                setAllChats((prev) => {
                    return prev.map((chat) => {
                        if (chat.id === chatId && chat.lastMessage?.id === messageId) {
                            return {
                                ...chat,
                                lastMessage: {
                                    ...chat.lastMessage,
                                    body: "(message unsent)"
                                }
                            } as any;
                        }
                        return chat;
                    });
                });
            }
        };

        socket.on('chat:message:new', handleNewMessage);
        socket.on('notification:new', handleNotification);
        // socket.on('chat:read-all', handleReadEvent);
        socket.on('chat:read-receipt', handleReadEvent);
        socket.on('chat:message:updated', handleMessageUpdate);
        socket.on('chat:message:deleted', handleMessageDelete);

        return () => {
            socket.off('chat:message:new', handleNewMessage);
            socket.off('notification:new', handleNotification);
            // socket.off('chat:read-all', handleReadEvent);
            socket.off('chat:read-receipt', handleReadEvent);
            socket.off('chat:message:updated', handleMessageUpdate);
            socket.off('chat:message:deleted', handleMessageDelete);
        };
    }, [socket, isConnected, chatWindows, currentUser?.id, triggerGetChatById]);

    // Presentation logic: Separated from state updates for performance
    const sortedChats = useMemo(() => {
        return [...allChats].sort((a, b) => {
            const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
            const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
            
            if (timeB !== timeA) return timeB - timeA;
            
            const createA = new Date(a.createdAt || 0).getTime();
            const createB = new Date(b.createdAt || 0).getTime();
            if (createB !== createA) return createB - createA;

            return b.id.localeCompare(a.id);
        });
    }, [allChats]);

    const members = membersData?.data || membersData?.members || [];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (target.closest('[data-portal="true"]')) return;
            if (chatDropdownRef.current && !chatDropdownRef.current.contains(target)) {
                setIsChatDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleChatSelect = useCallback((chatId: string) => {
        const chat = allChats.find((c: any) => c.id === chatId);
        const participant = chat?.participants.find((p: any) => p.id !== currentUser?.id);
        onOpenChat(chatId, participant);
        setIsChatDropdownOpen(false);
    }, [allChats, currentUser?.id, onOpenChat]);

    const handleMemberSelect = React.useCallback((chatId: string, participant: ChatParticipant) => {
        onOpenChat(chatId, participant);
        setIsChatDropdownOpen(false);
    }, [onOpenChat]);

    const handleLeaveChatSuccess = React.useCallback((chatId: string) => {
        setAllChats((prev) => prev.filter((c) => c.id !== chatId));
    }, []);

    const handleLoadMoreChats = React.useCallback(() => {
        setChatPage(prev => prev + 1);
    }, []);

    const { data: unreadCountData } = useGetTotalUnreadCountQuery();
    const totalUnreadCount = unreadCountData?.totalUnreadCount || 0;

    const hasMoreChats = chatsData?.total > allChats?.length && !isExhausted;

    return (
        <div className="hidden lg:block relative" ref={chatDropdownRef}>
            <IconButton
                IconComponent={ChatSVGComponent}
                onClick={() => setIsChatDropdownOpen(!isChatDropdownOpen)}
                isActive={isChatDropdownOpen}
                badgeCount={totalUnreadCount}
            />
            {isChatDropdownOpen && (
                <ChatDropdown
                    chats={sortedChats}
                    users={members}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    onChatSelect={handleChatSelect}
                    onMemberSelect={handleMemberSelect}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    isLoadingChats={isFetchingChats && chatPage === 1}
                    isLoadingMembers={isFetchingMembers}
                    hasMoreChats={hasMoreChats}
                    isLoadingMoreChats={isFetchingChats && chatPage > 1}
                    onLoadMoreChats={handleLoadMoreChats}
                    onLeaveSuccess={handleLeaveChatSuccess}
                />
            )}
        </div>
    );
};
