import React, { useRef, useEffect, useState, useCallback } from "react";
import MessageItem from "./MessageItem";
import { MessageResponse } from "@/types/chatType/messageType";
import { Member } from "@/types/chatType/chatType";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useChatScroll } from "@/hooks/useChatScroll";
import { ArrowDown } from "lucide-react";
import { MessageItemSkeleton } from "./MessageSkeleton";

interface MessageListProps {
    messages: MessageResponse[];
    member: Member;
    editingMessage: MessageResponse | null;
    onReply: (message: MessageResponse) => void;
    onEdit: (message: MessageResponse) => void;
    onUnsend: (messageId: string) => void;
    onRetryUpload?: (clientId: string) => void;
    onRemoveLocalMessage?: (clientId: string) => void;
    hasMore: boolean;
    loadMore: () => void;
    isLoadingMore: boolean;
    chatId: string;
}

const MessageList = React.memo(({
    messages,
    member,
    editingMessage,
    onReply,
    onEdit,
    onUnsend,
    onRetryUpload,
    onRemoveLocalMessage,
    hasMore,
    loadMore,
    isLoadingMore,
    chatId,
}: MessageListProps) => {
    // console.log("MessageList rendering")
    const currentUser = useSelector((state: RootState) => state.user.user);
    const currentUserId = currentUser?.id || "";

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [showDropdownId, setShowDropdownId] = useState<string | null>(null);
    const [dropdownCoords, setDropdownCoords] = useState<{ top: number, left: number } | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);

    const { observerRef } = useInfiniteScroll({
        onLoadMore: loadMore,
        hasMore,
        isLoading: isLoadingMore,
    });

    const { showNewMessageIndicator, scrollToBottom } = useChatScroll({
        chatContainerRef,
        messagesEndRef,
        messages,
        chatId,
    });

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current && 
                !dropdownRef.current.contains(event.target as Node) &&
                toggleRef.current &&
                !toggleRef.current.contains(event.target as Node)
            ) {
                setShowDropdownId(null);
                setDropdownCoords(null);
            }
        };

        const handleScroll = () => {
            if (showDropdownId) {
                setShowDropdownId(null);
                setDropdownCoords(null);
            }
        };

        if (showDropdownId) {
            document.addEventListener("mousedown", handleClickOutside);
            window.addEventListener("scroll", handleScroll, true);
            window.addEventListener("resize", handleScroll);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            window.removeEventListener("scroll", handleScroll, true);
            window.removeEventListener("resize", handleScroll);
        };
    }, [showDropdownId]);

    const formatTime = useCallback((date: Date) => {
        return new Intl.DateTimeFormat("en-US", {
            weekday: "short",
            hour: "numeric",
            minute: "2-digit",
        }).format(date);
    }, []);

    return (
        <div 
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-3 bg-white relative"
        >
            {/* Sentinel for infinite scroll */}
            <div ref={observerRef} className="h-1" />
            
            {isLoadingMore && (
                <div className="py-2">
                    <MessageItemSkeleton isCurrentUser={false} />
                </div>
            )}


            {messages?.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">
                        Say hello to {member?.name?.split(' ')[0]}!
                    </h3>
                    <p className="text-base text-gray-500 max-w-[300px] leading-relaxed">
                        Start a conversation and build a great connection.
                    </p>
                </div>
            ) : (
                messages?.map((message, index) => {
                    const isCurrentUser = message?.senderId === currentUserId;
                    const showTimestamp =
                        index === 0 ||
                        new Date(messages[index - 1]?.createdAt).getTime() !==
                        new Date(message?.createdAt).getTime();

                    return (
                        <MessageItem
                            key={message?.id}
                            message={message}
                            member={member}
                            isCurrentUser={isCurrentUser}
                            showTimestamp={showTimestamp}
                            formatTime={formatTime}
                            isEditing={editingMessage?.id === message?.id}
                            onReply={onReply}
                            onEdit={onEdit}
                            onUnsend={onUnsend}
                            onRetryUpload={onRetryUpload}
                            onRemoveLocalMessage={onRemoveLocalMessage}
                            showDropdownId={showDropdownId}
                            setShowDropdownId={setShowDropdownId}
                            dropdownCoords={dropdownCoords}
                            setDropdownCoords={setDropdownCoords}
                            dropdownRef={dropdownRef}
                            toggleRef={toggleRef}
                        />
                    );
                })
            )}
            <div ref={messagesEndRef} className="h-1" />

            {/* New Message Indicator */}
            {showNewMessageIndicator && (
                <div className="sticky bottom-4 left-0 right-0 flex justify-center z-20 pointer-events-none">
                    <button
                        className="rounded-full shadow-lg bg-blue-600 hover:bg-blue-700 text-white pointer-events-auto flex items-center gap-2 animate-bounce px-4 py-2 text-sm font-medium transition-colors"
                        onClick={() => scrollToBottom("smooth")}
                    >
                        <ArrowDown className="w-4 h-4" />
                        New Messages
                    </button>
                </div>
            )}
        </div>
    );
});

MessageList.displayName = "MessageList";

export default MessageList;
