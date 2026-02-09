"use client";

import React, { useState, useRef, useEffect } from "react";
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

export const ChatAction = ({ onOpenChat }: ChatActionProps) => {
    const [isChatDropdownOpen, setIsChatDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery, 500);
    const chatDropdownRef = useRef<HTMLDivElement>(null);

    const { data: chatsData } = useGetChatsQuery({ search: debouncedSearch });
    const { data: membersData } = useGetMembersQuery({});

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
        onOpenChat(chatId);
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
                />
            )}
        </div>
    );
};
