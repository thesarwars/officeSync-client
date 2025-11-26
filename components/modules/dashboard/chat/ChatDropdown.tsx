"use client";

import React, { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { Member, Chat } from "./types";
import { ChatListItem } from "./ChatListItem";
import { MemberListItem } from "./MemberListItem";

interface ChatDropdownProps {
    chats: Chat[];
    members: Member[];
    onChatSelect: (memberId: string) => void;
    onMemberSelect: (memberId: string) => void;
}

type TabType = "chats" | "members";

export const ChatDropdown: React.FC<ChatDropdownProps> = ({
    chats,
    members,
    onChatSelect,
    onMemberSelect,
}) => {
    const [activeTab, setActiveTab] = useState<TabType>(
        chats.length > 0 ? "chats" : "members"
    );
    const [searchQuery, setSearchQuery] = useState("");

    const filteredChats = useMemo(() => {
        if (!searchQuery) return chats;
        const query = searchQuery.toLowerCase();
        return chats.filter((chat) => {
            const member = members.find((m) => m.id === chat.memberId);
            return member?.name.toLowerCase().includes(query);
        });
    }, [chats, members, searchQuery]);

    const filteredMembers = useMemo(() => {
        if (!searchQuery) return members;
        const query = searchQuery.toLowerCase();
        return members.filter((member) =>
            member.name.toLowerCase().includes(query)
        );
    }, [members, searchQuery]);

    const searchPlaceholder =
        activeTab === "chats" ? "Search conversations..." : "Search members...";

    return (
        <div className="absolute right-0 top-14 w-96 bg-white border border-gray-200 rounded-lg shadow-xl z-50 max-h-[600px] flex flex-col">
            {/* Search Bar */}
            <div className="p-3 border-b border-gray-200">
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                        type="text"
                        placeholder={searchPlaceholder}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full text-sm outline-none focus:bg-gray-200 transition-colors"
                    />
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200">
                <button
                    onClick={() => setActiveTab("chats")}
                    className={`flex-1 py-3 text-sm font-semibold transition-colors relative ${activeTab === "chats"
                            ? "text-blue-600"
                            : "text-gray-600 hover:bg-gray-50"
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
                            : "text-gray-600 hover:bg-gray-50"
                        }`}
                >
                    Members
                    {activeTab === "members" && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                    )}
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
                {activeTab === "chats" ? (
                    filteredChats.length > 0 ? (
                        filteredChats.map((chat) => {
                            const member = members.find((m) => m.id === chat.memberId);
                            if (!member) return null;
                            return (
                                <ChatListItem
                                    key={chat.id}
                                    chat={chat}
                                    member={member}
                                    onClick={() => onChatSelect(chat.memberId)}
                                />
                            );
                        })
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                            <p className="text-gray-500 text-sm mb-2">No conversations yet</p>
                            <button
                                onClick={() => setActiveTab("members")}
                                className="text-blue-600 text-sm font-medium hover:underline"
                            >
                                Start a conversation
                            </button>
                        </div>
                    )
                ) : (
                    filteredMembers.length > 0 ? (
                        filteredMembers.map((member) => (
                            <MemberListItem
                                key={member.id}
                                member={member}
                                onClick={() => onMemberSelect(member.id)}
                            />
                        ))
                    ) : (
                        <div className="flex items-center justify-center py-12 px-4">
                            <p className="text-gray-500 text-sm">No members found</p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};
