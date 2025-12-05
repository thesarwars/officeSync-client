"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { User, IChat } from "./types";
import { ChatListItem } from "./ChatListItem";
import { MemberListItem } from "./MemberListItem";
import { CURRENT_USER_ID, getOtherUserId, getUserById } from "./demoData";

interface MobileChatListProps {
    chats: IChat[];
    users: User[];
}

type TabType = "chats" | "members";

export const MobileChatList: React.FC<MobileChatListProps> = ({
    chats,
    users,
}) => {
    const router = useRouter();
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

    const handleChatSelect = (chatId: number) => {
        router.push(`/chat/${chatId}`);
    };

    const handleMemberSelect = (userId: number) => {
        // Find existing chat with this user
        const existingChat = chats.find(chat =>
            getOtherUserId(chat, CURRENT_USER_ID) === userId
        );

        if (existingChat) {
            // Open existing chat
            router.push(`/chat/${existingChat.id}`);
        } else {
            // Create new chat - for now, navigate to a new chat page
            // In real implementation, this would create a new chat via API
            router.push(`/chat/new?userId=${userId}`);
        }
    };

    return (
        <div className="h-full flex flex-col bg-white">
            {/* Fixed Header Section */}
            <div className="shrink-0 border-b border-gray-200 bg-white">
                {/* Header */}
                <div className="px-4 py-3 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-900">Chats</h1>
                </div>

                {/* Search Bar */}
                <div className="px-4 pb-3">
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
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-full text-sm outline-none focus:bg-gray-200 transition-colors"
                        />
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab("chats")}
                        className={`flex-1 py-3 text-sm font-semibold transition-colors relative ${activeTab === "chats"
                            ? "text-blue-600"
                            : "text-gray-600"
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
                            : "text-gray-600"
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
            <div className="flex-1 overflow-y-auto bg-white">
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
                                    onClick={() => handleChatSelect(chat.id)}
                                />
                            );
                        })
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <Search size={32} className="text-gray-400" />
                            </div>
                            <p className="text-gray-900 font-semibold mb-1">No conversations yet</p>
                            <p className="text-gray-500 text-sm mb-4">
                                Start chatting with your team members
                            </p>
                            <button
                                onClick={() => setActiveTab("members")}
                                className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 transition-colors"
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
                                onClick={() => handleMemberSelect(user.id)}
                            />
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <Search size={32} className="text-gray-400" />
                            </div>
                            <p className="text-gray-900 font-semibold mb-1">No members found</p>
                            <p className="text-gray-500 text-sm">
                                Try adjusting your search
                            </p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};
