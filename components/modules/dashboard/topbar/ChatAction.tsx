/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import ChatSVGComponent from "@/public/assets/dashboard-svg/Chat";
import { ChatDropdown } from "../chat/ChatDropdown";
import { IconButton } from "./IconButton";
import { useGetChatsQuery, useGetTotalUnreadCountQuery } from "@/lib/api/chatApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import useDebounce from "@/hooks/useDebounce";

import { Chat, ChatParticipant } from "@/types/chatType/chatType";

interface ChatActionProps {
    onOpenChat: (chatId: string, participant?: ChatParticipant) => void;
}


export const ChatAction = ({ onOpenChat }: ChatActionProps) => {
    const currentUser = useSelector((state: RootState) => state.user.user);
    const [isChatDropdownOpen, setIsChatDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState<"chats" | "members">("chats");
    const debouncedSearch = useDebounce(searchQuery, 500);
    const chatDropdownRef = useRef<HTMLDivElement>(null);

    // Pagination states
    const [chatPage, setChatPage] = useState(1);
    const [allChats, setAllChats] = useState<Chat[]>([]);
    const [prevSearch, setPrevSearch] = useState(debouncedSearch);
    const [processedChatsData, setProcessedChatsData] = useState<any>(null);

    const { 
        data: chatsData,
        isFetching: isFetchingChats 
    } = useGetChatsQuery(
        { page: chatPage, limit: 20, search: debouncedSearch },
        { skip: activeTab !== "chats" || !isChatDropdownOpen }
    );
    const { 
        data: membersData,
        isFetching: isFetchingMembers 
    } = useGetMembersQuery(
        { page: 1, limit: 20, search: debouncedSearch },
        { skip: activeTab !== "members" || !isChatDropdownOpen }
    );

    // Reset and accumulation logic
    if (debouncedSearch !== prevSearch) {
        setPrevSearch(debouncedSearch);
        setChatPage(1);
        setProcessedChatsData(null);
    }

    if (chatsData?.chats && chatsData !== processedChatsData) {
        setProcessedChatsData(chatsData);
        setAllChats((prev) => {
            const base = chatPage === 1 ? [] : prev;
            const existingIds = new Set(base.map(c => c.id));
            const uniqueNew = chatsData?.chats?.filter((nc: Chat) => !existingIds.has(nc.id));
            return [...base, ...uniqueNew];
        });
    }

    const members = membersData?.data || [];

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

    const handleChatSelect = (chatId: string) => {
        const chat = allChats.find((c: any) => c.id === chatId);
        const participant = chat?.participants.find((p: any) => p.id !== currentUser?.id);
        onOpenChat(chatId, participant);
        setIsChatDropdownOpen(false);
    };

    const handleMemberSelect = (chatId: string, participant: ChatParticipant) => {
        onOpenChat(chatId, participant);
        setIsChatDropdownOpen(false);
    };

    const { data: unreadCountData } = useGetTotalUnreadCountQuery();
    const totalUnreadCount = unreadCountData?.totalUnreadCount || 0;

    const hasMoreChats = chatsData?.total > allChats?.length;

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
                    chats={allChats}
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
                    onLoadMoreChats={() => setChatPage(prev => prev + 1)}
                />
            )}
        </div>
    );
};
