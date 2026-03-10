import React, { useRef, useCallback } from "react";
// import Image from "next/image";
import MobileMessageItem from "./MobileMessageItem";
import { MessageResponse } from "@/types/chatType/messageType";
import { ChatParticipant } from "@/types/chatType/chatType";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useChatScroll } from "@/hooks/useChatScroll";
import { ArrowDown } from "lucide-react";
import { MessageItemSkeleton } from "./MessageSkeleton";

interface MobileMessageListProps {
    messages: MessageResponse[];
    participant: ChatParticipant;
    editingMessage: MessageResponse | null;
    onReply: (message: MessageResponse) => void;
    onEdit: (message: MessageResponse) => void;
    onUnsend: (messageId: string) => void;
    showOptionsId: string | null;
    setShowOptionsId: (id: string | null) => void;
    dropdownCoords: { top: number, left: number } | null;
    setDropdownCoords: (coords: { top: number, left: number } | null) => void;
    optionsToggleRef: React.RefObject<HTMLButtonElement | null>;
    optionsRef: React.RefObject<HTMLDivElement | null>;
    hasMore: boolean;
    loadMore: () => void;
    isLoadingMore: boolean;
    chatId: string;
    onRetryUpload?: (clientId: string) => void;
    onRemoveLocalMessage?: (clientId: string) => void;
}

const MobileMessageList = React.memo(({
    messages,
    participant,
    editingMessage,
    onReply,
    onEdit,
    onUnsend,
    showOptionsId,
    setShowOptionsId,
    dropdownCoords,
    setDropdownCoords,
    optionsToggleRef,
    optionsRef,
    hasMore,
    loadMore,
    isLoadingMore,
    chatId,
    onRetryUpload,
    onRemoveLocalMessage,
}: MobileMessageListProps) => {
    // console.log("MobileMessageList rendering")
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const currentUser = useSelector((state: RootState) => state.user.user);
    const currentUserId = currentUser?.id;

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

    const formatTime = useCallback((date: Date) => {
        return new Intl.DateTimeFormat("en-US", {
            weekday: "short",
            hour: "numeric",
            minute: "2-digit",
        }).format(date);
    }, []);

    if (messages?.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
                {/* <div className="w-24 h-24 bg-white p-2 rounded-full shadow-xl mb-6 relative animate-bounce duration-[2000ms]">
                    <Image
                        src={participant?.avatarUrl || "/default-avatar.png"}
                        alt={participant?.displayName}
                        width={96}
                        height={96}
                        className="w-full h-full rounded-full object-cover"
                    />
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white border-4 border-white">
                        <span className="text-lg">👋</span>
                    </div>
                </div> */}
                <h3 className="text-xl font-bold text-gray-900 mb-2 tracking-tight">
                    Say hello to {participant?.displayName?.split(' ')[0]}!
                </h3>
                <p className="text-sm text-gray-500 max-w-[200px] leading-relaxed">
                    Start a conversation and build a great connection.
                </p>
            </div>
        );
    }

    return (
        <div 
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto px-4 py-6 space-y-4 bg-gray-50/30 relative"
        >
            {/* Sentinel for infinite scroll */}
            <div ref={observerRef} className="h-1" />

            {isLoadingMore && (
                <div className="py-2">
                    <MessageItemSkeleton isCurrentUser={false} />
                </div>
            )}


            {messages?.map((message, index) => {
                const isCurrentUser = message?.senderId === currentUserId;
                const showTimestamp = !!(
                    index === 0 ||
                    (new Date(messages[index - 1]?.createdAt).getTime() < 
                     new Date(message?.createdAt).getTime() - 15 * 60 * 1000) // Show timestamp if > 15 mins gap
                );

                return (
                    <MobileMessageItem
                        key={message?.id}
                        message={message}
                        isCurrentUser={isCurrentUser}
                        showTimestamp={showTimestamp}
                        formatTime={formatTime}
                        isEditing={editingMessage?.id === message?.id}
                        onReply={onReply}
                        onEdit={onEdit}
                        onUnsend={onUnsend}
                        showOptionsId={showOptionsId}
                        setShowOptionsId={setShowOptionsId}
                        dropdownCoords={dropdownCoords}
                        setDropdownCoords={setDropdownCoords}
                        optionsToggleRef={optionsToggleRef}
                        optionsRef={optionsRef}
                        onRetryUpload={onRetryUpload}
                        onRemoveLocalMessage={onRemoveLocalMessage}
                    />
                );
            })}
            <div ref={messagesEndRef} className="h-2" />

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

MobileMessageList.displayName = "MobileMessageList";

export default MobileMessageList;
