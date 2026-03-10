"use client";

import React, { useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { ChatParticipant } from "@/types/chatType/chatType";
import { useChatActions } from "@/hooks/chat/useChatActions";
import { useMarkAllMessagesAsReadMutation } from "@/lib/api/chatApi";
import { usePresence } from "@/hooks/usePresence";
import ChatHeader from "./components/ChatHeader";
import MessageList from "./components/MessageList";
import ChatInput from "./components/ChatInput";
import TypingIndicator from "./components/TypingIndicator";
import { MessageSkeleton } from "./components/MessageSkeleton";
import { MessageResponse } from "@/types/chatType/messageType";

interface ChatWindowProps {
    chatId: string;
    participant: ChatParticipant;
    onMinimize: () => void;
    onClose: () => void;
    position: number;
    unreadCount?: number;
    isMinimized?: boolean;
}

export const ChatWindow = ({
    chatId,
    participant,
    onMinimize,
    onClose,
    position,
    unreadCount = 0,
    isMinimized = false,
}: ChatWindowProps) => {
    // console.log("ChatWindow rendering")
    const currentUser = useSelector((state: RootState) => state.user.user);
    
    const {
        messages,
        typingUsers,
        isFetchingMessages,
        isLoading: isLoadingMessages,
        hasMore,
        loadMore,
        startTyping,
        stopTyping,
        markAsRead,
        replyingTo,
        editingMessage,
        isSending,
        handleSendMessage,
        handleRetryUpload,
        handleRemoveLocalMessage,
        handleEditMessage,
        handleUnsendMessage,
        handleReplyMessage,
        cancelReply,
        cancelEdit
    } = useChatActions(chatId, currentUser?.id || "");
    
    const [markAllAsReadMutation] = useMarkAllMessagesAsReadMutation();
    const lastReadMessageIdRef = useRef<string | null>(null);
    const initialMarkedRef = useRef<string | null>(null);

    const markAllAsReadAsynchronous = useCallback(async (id: string) => {
        try {
            await markAllAsReadMutation(id).unwrap();
        } catch (err) {
            console.error("Failed to mark all as read API:", err);
            // Reset ref on failure so it can try again
            initialMarkedRef.current = null;
        }
    }, [markAllAsReadMutation]);

    // Initial Mark All as Read API call on mount
    useEffect(() => {
        if (chatId && unreadCount > 0 && initialMarkedRef.current !== chatId) {
            initialMarkedRef.current = chatId;
            markAllAsReadAsynchronous(chatId);
        }
    }, [chatId, unreadCount, markAllAsReadAsynchronous]);

    // Mark as read via socket for new incoming messages during active session
    useEffect(() => {
        const lastMessage = messages[messages.length - 1];
        if (!lastMessage || !chatId) return;

        const latestMsgId = lastMessage.id;
        const shouldMarkAsRead = 
            latestMsgId &&
            lastReadMessageIdRef.current !== latestMsgId &&
            lastMessage.senderId !== currentUser?.id;

        if (shouldMarkAsRead) {
            lastReadMessageIdRef.current = latestMsgId;
            markAsRead(latestMsgId);
        }
    }, [chatId, messages, currentUser?.id, markAsRead]);

    const { isUserOnline } = usePresence();

    // Convert to Member format for compatibility with existing components
    const member = React.useMemo(() => ({
        id: participant?.id,
        name: participant?.displayName,
        avatar: participant?.avatarUrl,
        isActive: isUserOnline(participant?.id),
        leftAt: participant?.leftAt,
    }), [participant, isUserOnline]);

    const handleEditMessageCallback = useCallback((msg: MessageResponse) => {
        handleEditMessage(msg);
    }, [handleEditMessage]);

    // Responsive positioning
    const rightPosition = 20 + position * 340;

    return (
        <div
            className={`fixed bottom-0 inset-x-0 sm:inset-x-auto sm:w-80 md:w-96 bg-white border border-gray-200 sm:rounded-t-lg shadow-2xl z-50 flex flex-col h-[calc(100vh-4rem)] sm:h-[500px] ${isMinimized ? 'hidden' : 'flex'}`}
            style={{
                right: typeof window !== 'undefined' && window.innerWidth >= 640 ? `${rightPosition}px` : '0',
            }}
        >
            <ChatHeader 
                member={member} 
                onMinimize={onMinimize} 
                onClose={onClose} 
            />

            <div className="flex-1 overflow-hidden relative flex flex-col">
                {isLoadingMessages && messages?.length === 0 ? (
                    <MessageSkeleton />
                ) : (
                    <MessageList
                        key={chatId}
                        chatId={chatId}
                        messages={messages}
                        member={member}
                        editingMessage={editingMessage}
                        onReply={handleReplyMessage}
                        onEdit={handleEditMessageCallback}
                        onUnsend={handleUnsendMessage}
                        onRetryUpload={handleRetryUpload}
                        onRemoveLocalMessage={handleRemoveLocalMessage}
                        hasMore={hasMore}
                        loadMore={loadMore}
                        isLoadingMore={isFetchingMessages}
                    />
                )}
            </div>

            <TypingIndicator typingUsers={typingUsers} />

            <ChatInput 
              key={editingMessage?.id || "new-message"} 
                onSend={handleSendMessage}
                replyingTo={replyingTo}
                cancelReply={cancelReply}
                editingMessage={editingMessage}
                cancelEdit={cancelEdit}
                member={member}
                onTyping={startTyping}
                onStopTyping={stopTyping}
                isSending={isSending}
            />
        </div>
    );
};