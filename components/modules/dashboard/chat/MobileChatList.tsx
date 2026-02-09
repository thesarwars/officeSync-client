/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState,  useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2 } from "lucide-react";
import { ChatListItem } from "./ChatListItem";
import { MemberListItem } from "./MemberListItem";
import { useGetChatsQuery } from "@/lib/api/chatApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import useDebounce from "@/hooks/useDebounce";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { Chat, ChatParticipant } from "@/types/chatType/chatType";

export const MobileChatList: React.FC = () => {
    const router = useRouter();
    const currentUser = useSelector((state: RootState) => state.user.user);
    const [activeTab, setActiveTab] = useState<"chats" | "members">("chats");
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery, 400);
    
    // Pagination states
    const [chatPage, setChatPage] = useState(1);
    const [memberPage, setMemberPage] = useState(1);
    const [allChats, setAllChats] = useState<Chat[]>([]);
    const [allMembers, setAllMembers] = useState<ChatParticipant[]>([]);

    const [prevSearch, setPrevSearch] = useState(debouncedSearch);
    const [processedChatsData, setProcessedChatsData] = useState<any>(null);
    const [processedMembersData, setProcessedMembersData] = useState<any>(null);
    
    const scrollRef = useRef<HTMLDivElement>(null);

    // API calls
    const { 
        data: chatsData, 
        isFetching: isFetchingChats,
        isLoading: isLoadingChats 
    } = useGetChatsQuery({ 
        page: chatPage, 
        limit: 20, 
        search: debouncedSearch 
    }, {
        skip: activeTab !== "chats"
    });

    const { 
        data: membersData, 
        isFetching: isFetchingMembers,
        isLoading: isLoadingMembers 
    } = useGetMembersQuery({ 
        page: memberPage, 
        limit: 20, 
        search: debouncedSearch 
    }, {
        skip: activeTab !== "members"
    });

    // Handle search reset
    // useEffect(() => {
    //     setTimeout(() => {
    //         setChatPage(1);
    //         setAllChats([]);
    //         setMemberPage(1);
    //         setAllMembers([]);
    //     }, 0);
    // }, [debouncedSearch]);


     if (debouncedSearch !== prevSearch) {
        setPrevSearch(debouncedSearch);
        setChatPage(1);
        setMemberPage(1);
        setAllChats([]);
        setAllMembers([]);
        setProcessedChatsData(null);
        setProcessedMembersData(null);
    }

    // Update cumulative lists
    // useEffect(() => {
    //     if (chatsData?.chats) {
    //         setTimeout(() => {
    //             setAllChats(prev => {
    //                 const currentChats = chatPage === 1 ? [] : prev;
    //                 const newChats = chatsData?.chats?.filter(
    //                     (nc: Chat) => !currentChats.some(pc => pc.id === nc.id)
    //                 );
    //                 return [...currentChats, ...newChats];
    //             });
    //         }, 0);
    //     }
    // }, [chatsData, chatPage]);
        if (chatsData?.chats && chatsData !== processedChatsData) {
        setProcessedChatsData(chatsData);
        setAllChats((prev) => {
            const base = chatPage === 1 ? [] : prev;
            const existingIds = new Set(base.map(c => c.id));
            const uniqueNew = chatsData.chats.filter((nc: Chat) => !existingIds.has(nc.id));
            return [...base, ...uniqueNew];
        });
    }

    // useEffect(() => {
    //     const membersList = (membersData?.data || membersData?.members || []) as ChatParticipant[];
    //     const filteredList = membersList.filter(m => String(m?.id) !== String(currentUser?.id));
        
    //     if (filteredList.length > 0 || membersData) {
    //         setTimeout(() => {
    //             setAllMembers(prev => {
    //                 const currentMembers = memberPage === 1 ? [] : prev;
    //                 const newMembers = filteredList.filter(
    //                     (nm: ChatParticipant) => !currentMembers.some(pm => pm.id === nm.id)
    //                 );
    //                 return [...currentMembers, ...newMembers];
    //             });
    //         }, 0);
    //     }
    // }, [membersData, memberPage, currentUser?.id]);
  if (membersData && membersData !== processedMembersData) {
        setProcessedMembersData(membersData);
        
        const rawMembers = (membersData?.data || membersData?.members || []) as ChatParticipant[];
        const filteredList = rawMembers.filter(m => String(m?.id) !== String(currentUser?.id));

        setAllMembers((prev) => {
            const base = memberPage === 1 ? [] : prev;
            const existingIds = new Set(base.map(m => m.id));
            const uniqueNew = filteredList.filter((nm: ChatParticipant) => !existingIds.has(nm.id));
            return [...base, ...uniqueNew];
        });
    }



    // const handleScroll = useCallback(() => {
    //     if (!scrollRef.current) return;
    //     const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    //     if (scrollTop + clientHeight >= scrollHeight - 100) {
    //         if (activeTab === "chats" && !isFetchingChats && chatsData?.total > allChats.length) {
    //             setChatPage(prev => prev + 1);
    //         } else if (activeTab === "members" && !isFetchingMembers && (membersData?.total || membersData?.length) > allMembers.length) {
    //             setMemberPage(prev => prev + 1);
    //         }
    //     }
    // }, [activeTab, isFetchingChats, isFetchingMembers, chatsData, membersData, allChats.length, allMembers.length]);
   const handleScroll = useCallback(() => {
        if (!scrollRef.current || isFetchingChats || isFetchingMembers) return;
        const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
        if (scrollTop + clientHeight >= scrollHeight - 150) {
            if (activeTab === "chats" && chatsData?.total > allChats.length) {
                setChatPage(prev => prev + 1);
            } else if (activeTab === "members" && (membersData?.total || membersData?.length) > allMembers.length) {
                setMemberPage(prev => prev + 1);
            }
        }
    }, [activeTab, isFetchingChats, isFetchingMembers, chatsData, membersData, allChats.length, allMembers.length]);

    // const isInitialLoading = activeTab === "chats" ? (isLoadingChats && chatPage === 1) : (isLoadingMembers && memberPage === 1);

    const handleChatSelect = (chatId: string) => {
        router.push(`/chat/${chatId}`);
    };

    const searchPlaceholder =
        activeTab === "chats" ? "Search conversations..." : "Search members...";

    const isInitialLoading = activeTab === "chats" ? (isLoadingChats && chatPage === 1) : (isLoadingMembers && memberPage === 1);
    const isSearching = debouncedSearch !== searchQuery;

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
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-full text-sm outline-none focus:bg-gray-200 focus:ring-2 focus:ring-blue-100 transition-all"
                        />
                        {(isFetchingChats || isFetchingMembers) && searchQuery && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <Loader2 size={16} className="animate-spin text-blue-500" />
                            </div>
                        )}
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

            {/* Scrollable Content */}
            <div 
                ref={scrollRef}
                onScroll={handleScroll}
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
                            {allChats?.map((chat) => (
                                <ChatListItem
                                    key={chat?.id}
                                    chat={chat}
                                    onClick={() => handleChatSelect(chat?.id)}
                                />
                            ))}
                            {isFetchingChats && chatPage > 1 && (
                                <div className="py-4 flex justify-center">
                                    <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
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
                    allMembers?.length > 0 ? (
                        <div className="divide-y divide-gray-50">
                            {allMembers?.map((member) => {
                                const existingChat = allChats.find((c: Chat) => 
                                    c.type === "direct" && 
                                    c.participants.some((p: ChatParticipant) => p.id === member.id)
                                );
                                return (
                                    <MemberListItem
                                        key={member?.id}
                                        member={member}
                                        existingChatId={existingChat?.id}
                                        onSuccess={(chatId) => router.push(`/chat/${chatId}`)}
                                    />
                                );
                            })}
                            {isFetchingMembers && memberPage > 1 && (
                                <div className="py-4 flex justify-center">
                                    <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                                </div>
                            )}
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