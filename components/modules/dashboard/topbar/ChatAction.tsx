/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import ChatSVGComponent from "@/public/assets/dashboard-svg/Chat";
import { ChatDropdown } from "../chat/ChatDropdown";
import { IconButton } from "./IconButton";
import { useGetChatsQuery } from "@/lib/api/chatApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import useDebounce from "@/hooks/useDebounce";

import { ChatParticipant } from "@/types/chatType/chatType";

interface ChatActionProps {
    onOpenChat: (chatId: string, participant?: ChatParticipant) => void;
}

const EMPTY_QUERY = {};

export const ChatAction = ({ onOpenChat }: ChatActionProps) => {
    const currentUser = useSelector((state: RootState) => state.user.user);
    const [isChatDropdownOpen, setIsChatDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery, 500);
    const chatDropdownRef = useRef<HTMLDivElement>(null);

    const { 
        data: chatsData,
        isFetching: isFetchingChats 
    } = useGetChatsQuery(
        debouncedSearch ? { search: debouncedSearch } : EMPTY_QUERY, 
        { skip: !isChatDropdownOpen }
    );
    const { 
        data: membersData,
        isFetching: isFetchingMembers 
    } = useGetMembersQuery(
        debouncedSearch ? { search: debouncedSearch } : EMPTY_QUERY, 
        { skip: !isChatDropdownOpen }
    );

    const chats = chatsData?.chats || [];
    const members = membersData?.data || [];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (chatDropdownRef.current && !chatDropdownRef.current.contains(event.target as Node)) {
                setIsChatDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleChatSelect = (chatId: string) => {
        const chat = chats.find((c: any) => c.id === chatId);
        const participant = chat?.participants.find((p: any) => p.id !== currentUser?.id);
        onOpenChat(chatId, participant);
        setIsChatDropdownOpen(false);
    };

    const handleMemberSelect = (chatId: string, participant: ChatParticipant) => {
        onOpenChat(chatId, participant);
        setIsChatDropdownOpen(false);
    };

    return (
        <div className="hidden lg:block relative" ref={chatDropdownRef}>
            <IconButton
                IconComponent={ChatSVGComponent}
                onClick={() => setIsChatDropdownOpen(!isChatDropdownOpen)}
                isActive={isChatDropdownOpen}
            />
            {isChatDropdownOpen && (
                <ChatDropdown
                    chats={chats}
                    users={members}
                    onChatSelect={handleChatSelect}
                    onMemberSelect={handleMemberSelect}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    isLoadingChats={isFetchingChats}
                    isLoadingMembers={isFetchingMembers}
                />
            )}
        </div>
    );
};
