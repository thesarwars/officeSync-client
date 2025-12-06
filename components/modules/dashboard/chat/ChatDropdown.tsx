"use client";

import React, { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { User, IChat } from "./types";
import { ChatListItem } from "./ChatListItem";
import { MemberListItem } from "./MemberListItem";
import { CURRENT_USER_ID, getOtherUserId, getUserById } from "./demoData";

interface ChatDropdownProps {
    chats: IChat[];
    users: User[];
    onChatSelect: (userId: number) => void;
    onMemberSelect: (userId: number) => void;
}

type TabType = "chats" | "members";

export const ChatDropdown: React.FC<ChatDropdownProps> = ({
    chats,
    users,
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
            const otherUserId = getOtherUserId(chat, CURRENT_USER_ID);
            const user = getUserById(otherUserId);
            return user?.name.toLowerCase().includes(query);
        });
    }, [chats, searchQuery]);

    const filteredUsers = useMemo(() => {
        if (!searchQuery) return users.filter(u => u.id !== CURRENT_USER_ID);
        const query = searchQuery.toLowerCase();
        return users.filter((user) =>
            user.id !== CURRENT_USER_ID && user.name.toLowerCase().includes(query)
        );
    }, [users, searchQuery]);

    const searchPlaceholder =
        activeTab === "chats" ? "Search conversations..." : "Search members...";

    return (
        <div className="absolute right-0 top-16 w-[calc(100vw-2rem)] sm:w-[500px] bg-white border border-gray-200 rounded-lg shadow-xl z-50 max-h-[70vh] sm:max-h-[600px] flex flex-col">
            {/* Search Bar */}
            <div className="p-2.5 sm:p-3 border-b border-gray-200">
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
                        className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 bg-gray-100 rounded-full text-sm outline-none focus:bg-gray-200 transition-colors"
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
                            const otherUserId = getOtherUserId(chat, CURRENT_USER_ID);
                            const user = getUserById(otherUserId);
                            if (!user) return null;
                            return (
                                <ChatListItem
                                    key={chat.id}
                                    chat={chat}
                                    user={user}
                                    onClick={() => onChatSelect(otherUserId)}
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
                    filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                            <MemberListItem
                                key={user.id}
                                user={user}
                                onClick={() => onMemberSelect(user.id)}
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