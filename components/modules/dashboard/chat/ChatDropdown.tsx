import React, { useCallback, useMemo } from "react";
import { Search, CircleX, Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { Chat, ChatParticipant } from "@/types/chatType/chatType";
import { ChatListItem } from "./ChatListItem";
import { MemberListItem } from "./MemberListItem";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";


interface ChatDropdownProps {
    chats: Chat[];
    users: ChatParticipant[];
    activeTab: "chats" | "members";
    setActiveTab: (tab: "chats" | "members") => void;
    onChatSelect: (id: string) => void;
    onMemberSelect: (id: string, participant: ChatParticipant) => void;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    isLoadingChats?: boolean;
    isLoadingMembers?: boolean;
    hasMoreChats?: boolean;
    isLoadingMoreChats?: boolean;
    onLoadMoreChats?: () => void;
    onLeaveSuccess?: (id: string) => void;
}

export const ChatDropdown = React.memo(({
    chats,
    users,
    activeTab,
    setActiveTab,
    onChatSelect,
    onMemberSelect,
    searchQuery,
    onSearchChange,
    isLoadingChats = false,
    isLoadingMembers = false,
    hasMoreChats = false,
    isLoadingMoreChats = false,
    onLoadMoreChats,
    onLeaveSuccess,
}: ChatDropdownProps) => {
    // console.log("ChatDropdown rendering")
    const currentUser = useSelector((state: RootState) => state.user.user);

    const { observerRef } = useInfiniteScroll({
        onLoadMore: onLoadMoreChats || (() => {}),
        hasMore: hasMoreChats,
        isLoading: isLoadingChats || isLoadingMoreChats,
    });

    const filteredUsers = useMemo(() => {
        const baseUsers = users?.filter(u => String(u?.id) !== String(currentUser?.id));
        if (!searchQuery) return baseUsers;
        
        const query = searchQuery.toLowerCase();
        return baseUsers?.filter((user) =>
            user?.displayName?.toLowerCase().includes(query) || 
            user?.email?.toLowerCase().includes(query)
        );
    }, [users, searchQuery, currentUser?.id]);

    const handleMemberItemSuccess = useCallback((chatId: string, participant?: ChatParticipant) => {
        if (participant) {
            onMemberSelect(chatId, participant);
        } else {
            onChatSelect(chatId);
        }
    }, [onChatSelect, onMemberSelect]);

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
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full pl-9 sm:pl-10 pr-10 py-2 bg-gray-100 rounded-full text-sm outline-none focus:bg-gray-200 transition-colors"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => onSearchChange("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <CircleX size={16} />
                        </button>
                    )}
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
            <div className="flex-1 overflow-y-auto min-h-[200px] flex flex-col relative whitespace-nowrap">
                {activeTab === "chats" ? (
                    isLoadingChats ? (
                        <div className="p-4 space-y-4 animate-pulse">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-gray-100" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-100 rounded w-1/2" />
                                        <div className="h-3 bg-gray-100 rounded w-3/4" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : chats?.length > 0 ? (
                        <>
                            {chats?.map((chat) => (
                                <ChatListItem
                                    key={chat?.id}
                                    chat={chat}
                                    onClick={() => onChatSelect(chat?.id)}
                                    onLeaveSuccess={onLeaveSuccess}
                                />
                            ))}
                            
                            {/* Pagination Sentinel */}
                            {hasMoreChats ? (
                                <div ref={observerRef} className="py-4 flex justify-center border-t border-gray-50 bg-gray-50/20">
                                    <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                                </div>
                            ) : chats?.length > 0 && !isLoadingChats && (
                                <div className="py-6 px-4 text-center border-t border-gray-50 bg-gray-50/10">
                                    <p className="text-gray-400 text-[11px] font-medium italic">
                                        There is no more chats
                                    </p>
                                </div>
                            )}
                        </>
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
                    isLoadingMembers ? (
                        <div className="p-4 space-y-4 animate-pulse">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-100" />
                                    <div className="h-4 bg-gray-100 rounded w-1/3" />
                                </div>
                            ))}
                        </div>
                    ) : filteredUsers?.length > 0 ? (
                        filteredUsers?.map((user) => {
                            const existingChat = chats?.find((c: Chat) => 
                                c.type === "direct" && 
                                c.participants.some((p: ChatParticipant) => p?.id === user?.id)
                            );
                            return (
                                <MemberListItem
                                    key={user?.id}
                                    member={user}
                                    existingChatId={existingChat?.id}
                                    onSuccess={handleMemberItemSuccess}
                                />
                            );
                        })
                    ) : (
                        <div className="flex items-center justify-center py-12 px-4">
                            <p className="text-gray-500 text-sm">No members found</p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
});

ChatDropdown.displayName = "ChatDropdown";
