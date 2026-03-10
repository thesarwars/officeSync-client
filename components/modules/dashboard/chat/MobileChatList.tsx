/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, CircleX } from "lucide-react";
import { ChatListItem } from "./ChatListItem";
import { MemberListItem } from "./MemberListItem";
import { useGetChatsQuery, useLazyGetChatByIdQuery } from "@/lib/api/chatApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { useSocketContext } from "@/providers/socket-provider";
import { useParams } from "next/navigation";
import useDebounce from "@/hooks/useDebounce";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { Chat, ChatParticipant } from "@/types/chatType/chatType";

const PAGE_LIMIT = 20;

export const MobileChatList = () => {
   
    const router = useRouter();
    const currentUser = useSelector((state: RootState) => state.user.user);
    const [activeTab, setActiveTab] = useState<"chats" | "members">("chats");
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery, 400);
    
    // Pagination states
    const [chatPage, setChatPage] = useState(1);
    const [allChats, setAllChats] = useState<Chat[]>([]);
    const [allMembers, setAllMembers] = useState<ChatParticipant[]>([]);

    const [prevSearch, setPrevSearch] = useState(debouncedSearch);
    const [lastProcessedMemberId, setLastProcessedMemberId] = useState<string | null>(null);
    const { socket, isConnected } = useSocketContext();
    const params = useParams();
    const processedLazyIds = useRef<Set<string>>(new Set());
    const [lastSyncKey, setLastSyncKey] = useState<string | null>(null);
    const [chatToFetchId, setChatToFetchId] = useState<string | null>(null);
    
    // Exhaustion state
    const [isChatsExhausted, setIsChatsExhausted] = useState(false);

    if (debouncedSearch !== prevSearch) {
        setPrevSearch(debouncedSearch);
        setChatPage(1);
        setIsChatsExhausted(false);
        setAllChats([]);
        setLastSyncKey(null);
    }

    // API calls
    const { 
        data: chatsData, 
        isFetching: isFetchingChats,
        isLoading: isLoadingChats 
    } = useGetChatsQuery({ 
        page: chatPage, 
        limit: PAGE_LIMIT, 
        search: debouncedSearch 
    }, {
        skip: activeTab !== "chats"
    });

    const { 
        data: membersData, 
        isFetching: isFetchingMembers,
        isLoading: isLoadingMembers 
    } = useGetMembersQuery(
        undefined,
        { skip: activeTab !== "members" }
    );

    const [triggerGetChatById, { data: newChatDetails }] = useLazyGetChatByIdQuery();

    // V6: Robust Sync Key (Concatenated IDs + Total)
    const currentSyncKey = useMemo(() => {
        if (!chatsData?.chats) return null;
        // V15: Include lastMessage details to detect edits/unsends
        return `${chatsData.chats.map((c: Chat) => `${c.id}-${c.updatedAt}-${c.unreadCount}-${c.lastMessage?.id}-${c.lastMessage?.body?.length}`).join(",")}-${chatsData.total}`;
    }, [chatsData?.chats, chatsData?.total]);

    if (chatsData && currentSyncKey !== lastSyncKey) {
        setLastSyncKey(currentSyncKey);

        if (chatsData.chats && chatsData.chats.length > 0) {
            setAllChats((prev) => {
                const chatMap = new Map(prev.map((chat) => [chat.id, chat]));
                chatsData.chats.forEach((newChat: Chat) => {
                    const existing = chatMap.get(newChat.id);
                    
                    // Conflict-Resistant Merging
                    const mergedChat = { ...newChat };

                    // V7: Proactively force unreadCount to 0 if we are on this chat route
                    const isChatActive = params.chatId === newChat.id 
                                        && document.visibilityState === 'visible';
                    if (isChatActive) {
                        mergedChat.unreadCount = 0;
                    }

                    if (existing) {
                        const localTime = new Date(existing.updatedAt).getTime();
                        const apiTime = new Date(newChat.updatedAt).getTime();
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
            if (chatsData.chats.length < PAGE_LIMIT && chatPage > 1) {
                setIsChatsExhausted(true);
            }
        } else if (chatsData.chats && chatsData.chats.length === 0 && chatPage > 1) {
            setIsChatsExhausted(true);
        }
    }

    const rawMembers = (membersData?.data || membersData?.members || []) as ChatParticipant[];
    const currentFirstMemberId = rawMembers?.[0]?.id || null;

    if (membersData && currentFirstMemberId !== lastProcessedMemberId) {
        setLastProcessedMemberId(currentFirstMemberId as string);

        const filteredList = rawMembers.filter(m => String(m?.id) !== String(currentUser?.id));
        setAllMembers(filteredList);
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
                        const updatedChats = [...prev];
                        const chat = { ...updatedChats[existingChatIndex] };
                        
                        // Intelligent Unread Logic for Mobile (V7: Visibility-Aware)
                        const isChatActive = params.chatId === chatId 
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
    }, [socket, isConnected, params?.chatId, currentUser?.id, triggerGetChatById]);

    // Presentation logic: Separated from state updates for performance
    const filteredMembers = useMemo(() => {
        if (!debouncedSearch) return allMembers;
        const query = debouncedSearch.toLowerCase();
        return allMembers.filter(m => 
            m?.displayName?.toLowerCase().includes(query) || 
            m?.email?.toLowerCase().includes(query)
        );
    }, [allMembers, debouncedSearch]);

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

    const hasMoreChats = chatsData?.total > allChats?.length && !isChatsExhausted;

    const { observerRef } = useInfiniteScroll({
        onLoadMore: () => {
            setChatPage(prev => prev + 1);
        },
        hasMore: hasMoreChats,
        isLoading: isFetchingChats,
    });

    const handleChatSelect = useCallback((chatId: string) => {
        router.push(`/chat/${chatId}`);
    }, [router]);

    const handleMemberItemSuccess = useCallback((chatId: string) => {
        router.push(`/chat/${chatId}`);
    }, [router]);

    const searchPlaceholder =
        activeTab === "chats" ? "Search conversations..." : "Search members...";

    // Loading state: showing full page spinner if we have NO data AND are fetching (initially or after reset)
    const isInitialLoading = activeTab === "chats" 
        ? ((isLoadingChats || (isFetchingChats && !lastSyncKey)) && allChats?.length === 0) || (searchQuery === "" && debouncedSearch !== "")
        : ((isLoadingMembers) && allMembers?.length === 0) || (searchQuery === "" && debouncedSearch !== "");
    
    // We are searching if the current input is not empty
    const isSearching = debouncedSearch !== "" || searchQuery !== "";

    return (
        <div className="h-full flex flex-col bg-white">
            {/* Fixed Header Section */}
            <div className="shrink-0 border-b border-gray-200 bg-white">
                <div className="px-4 py-3 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-900">Chats</h1>
                </div>

                {/* Search Bar */}
                <div className="px-4 pb-3">
                    <div className="relative">
                        <Search
                            size={18}
                            className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${isSearching ? "text-blue-500" : "text-gray-400"}`}
                        />
                        <input
                            type="text"
                            placeholder={searchPlaceholder}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-12 py-2.5 bg-gray-100 rounded-full text-sm outline-none focus:bg-gray-200 focus:ring-2 focus:ring-blue-100 transition-all font-medium"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                            {(isFetchingChats || isFetchingMembers) && searchQuery ? (
                                <Loader2 size={16} className="animate-spin text-blue-500" />
                            ) : searchQuery ? (
                                <button
                                    onClick={() => setSearchQuery("")}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <CircleX size={18} />
                                </button>
                            ) : null}
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab("chats")}
                        className={`flex-1 py-3 text-sm font-semibold transition-colors relative ${activeTab === "chats"
                            ? "text-blue-600"
                            : "text-gray-600 hover:text-gray-900"
                            }`}
                    >
                        Chats
                        {activeTab === "chats" && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab("members")}
                        className={`flex-1 py-3 text-sm font-semibold transition-colors relative ${activeTab === "members"
                            ? "text-blue-600"
                            : "text-gray-600 hover:text-gray-900"
                            }`}
                    >
                        Members
                        {activeTab === "members" && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                        )}
                    </button>
                </div>
            </div>

            <div 
                className="flex-1 overflow-y-auto bg-white custom-scrollbar"
            >
                {isInitialLoading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
                        <p className="text-gray-500 text-sm font-medium">Loading {activeTab}...</p>
                    </div>
                ) : activeTab === "chats" ? (
                    allChats?.length > 0 ? (
                        <div className="divide-y divide-gray-50">
                            {sortedChats?.map((chat) => (
                                <ChatListItem
                                    key={chat?.id}
                                    chat={chat}
                                    onClick={() => handleChatSelect(chat?.id)}
                                />
                            ))}
                            
                            {/* Pagination Status for Chats */}
                            {hasMoreChats ? (
                                <div ref={observerRef} className="py-6 flex justify-center">
                                    <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                                </div>
                            ) : allChats?.length > 0 && (
                                <div className="py-8 px-4 text-center">
                                    <p className="text-gray-400 text-xs font-medium bg-gray-50/50 py-2 rounded-lg border border-dashed border-gray-100 italic">
                                        There is no more chats
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                <Search size={32} className="text-gray-300" />
                            </div>
                            <p className="text-gray-900 font-bold mb-1">No conversations yet</p>
                            <p className="text-gray-500 text-sm mb-6 max-w-[200px]">
                                {searchQuery ? "No matches found for your search." : "Start chatting with your team members to see them here."}
                            </p>
                            {!searchQuery && (
                                <button
                                    onClick={() => setActiveTab("members")}
                                    className="px-8 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-full hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95"
                                >
                                    Find Members
                                </button>
                            )}
                        </div>
                    )
                ) : (
                    filteredMembers?.length > 0 ? (
                        <div className="divide-y divide-gray-50">
                            {filteredMembers?.map((member) => {
                                const existingChat = allChats?.find((c: Chat) => 
                                    c?.type === "direct" && 
                                    c?.participants?.some((p: ChatParticipant) => p?.id === member?.id)
                                );
                                return (
                                    <MemberListItem
                                        key={member?.id}
                                        member={member}
                                        existingChatId={existingChat?.id}
                                        onSuccess={handleMemberItemSuccess}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                <Search size={32} className="text-gray-300" />
                            </div>
                            <p className="text-gray-900 font-bold mb-1">No members found</p>
                            <p className="text-gray-500 text-sm">
                                Try a different search term.
                            </p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};