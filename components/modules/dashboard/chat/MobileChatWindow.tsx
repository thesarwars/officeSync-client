"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { useGetChatByIdQuery, useMarkAllMessagesAsReadMutation } from "@/lib/api/chatApi";
import { useChatActions } from "@/hooks/chat/useChatActions";
import { useCallback } from "react";
import { ChatParticipant } from "@/types/chatType/chatType";
import { MessageResponse } from "@/types/chatType/messageType";
import MobileChatHeader from "./components/MobileChatHeader";
import MobileMessageList from "./components/MobileMessageList";
import MobileChatInput from "./components/MobileChatInput";
import TypingIndicator from "./components/TypingIndicator";
import { MessageSkeleton } from "./components/MessageSkeleton";

interface MobileChatWindowProps {
    chatId: string;
}

const MobileChatWindow = ({
    chatId,
}: MobileChatWindowProps) => {
    const router = useRouter();
    const currentUser = useSelector((state: RootState) => state.user.user);
    const currentUserId = currentUser?.id || "";

    // API fetches
    const { data: chat, isLoading: isLoadingChat } = useGetChatByIdQuery(chatId);
    const [markAllAsReadMutation] = useMarkAllMessagesAsReadMutation();

    const {
        messages: socketMessages,
        typingUsers,
        startTyping,
        stopTyping,
        isFetchingMessages,
        isLoading: isLoadingMessages,
        hasMore,
        loadMore,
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
    } = useChatActions(chatId, currentUserId);

    const [showOptionsId, setShowOptionsId] = useState<string | null>(null);
    const [dropdownCoords, setDropdownCoords] = useState<{ top: number, left: number } | null>(null);
    
    const optionsRef = useRef<HTMLDivElement>(null);
    const optionsToggleRef = useRef<HTMLButtonElement>(null);
    const lastReadMessageIdRef = useRef<string | null>(null);
    const initialMarkedRef = useRef<string | null>(null);

    const handleEditMessageCallback = useCallback((msg: MessageResponse) => {
        handleEditMessage(msg);
        setShowOptionsId(null);
    }, [handleEditMessage]);

    const markAllAsReadAsynchronous = useCallback(async (id: string) => {
        try {
            await markAllAsReadMutation(id).unwrap();
        } catch (err) {
            console.error("Failed to mark all as read API:", err);
            initialMarkedRef.current = null;
        }
    }, [markAllAsReadMutation]);

    useEffect(() => {
        if (chatId && chat?.unreadCount && chat.unreadCount > 0 && initialMarkedRef.current !== chatId) {
            initialMarkedRef.current = chatId;
            markAllAsReadAsynchronous(chatId);
        }
    }, [chatId, chat?.unreadCount, markAllAsReadAsynchronous]);

    // Mark as read via socket for new incoming messages during active session
    useEffect(() => {
        const lastMessage = socketMessages[socketMessages.length - 1];
        if (!lastMessage || !chatId) return;

        const latestMsgId = lastMessage.id;
        const shouldMarkAsRead = 
            latestMsgId &&
            lastReadMessageIdRef.current !== latestMsgId &&
            lastMessage.senderId !== currentUserId;

        if (shouldMarkAsRead) {
            lastReadMessageIdRef.current = latestMsgId;
            markAsRead(latestMsgId);
        }
    }, [chatId, socketMessages, currentUserId, markAsRead]);

    const participant = useMemo(() => {
        if (!chat || !currentUserId) return null;
        return chat?.participants?.find((p: ChatParticipant) => p?.id !== currentUserId) || chat?.participants[0];
    }, [chat, currentUserId]);

    const handleBack = useCallback(() => {
        router.push("/chats");
    }, [router]);

    if (isLoadingChat && !participant) {
        return (
            <div className="flex flex-col h-screen bg-white">
                <div className="h-16 border-b border-gray-100 flex items-center px-4">
                    <div className="w-8 h-8 rounded-full bg-gray-50 mr-4" />
                    <div className="h-4 bg-gray-50 rounded w-32" />
                </div>
                <MessageSkeleton />
            </div>
        );
    }

    if (!chat || !participant) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-white p-8 text-center">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Chat not found</h2>
                <button onClick={handleBack} className="text-blue-600 font-semibold hover:underline">
                    Back to chats
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-white relative overflow-hidden">
            <MobileChatHeader
                participant={participant as ChatParticipant}
                onBack={handleBack}
            />

            <div className="flex-1 overflow-hidden relative flex flex-col">
                {isLoadingMessages && socketMessages?.length === 0 ? (
                    <MessageSkeleton />
                ) : (
                    <MobileMessageList
                        key={chatId}
                        chatId={chatId}
                        messages={socketMessages}
                        participant={participant as ChatParticipant}
                        editingMessage={editingMessage}
                        onReply={handleReplyMessage}
                        onEdit={handleEditMessageCallback}
                        onUnsend={handleUnsendMessage}
                        showOptionsId={showOptionsId}
                        setShowOptionsId={setShowOptionsId}
                        dropdownCoords={dropdownCoords}
                        setDropdownCoords={setDropdownCoords}
                        optionsToggleRef={optionsToggleRef}
                        optionsRef={optionsRef}
                        hasMore={hasMore}
                        loadMore={loadMore}
                        isLoadingMore={isFetchingMessages}
                        onRetryUpload={handleRetryUpload}
                        onRemoveLocalMessage={handleRemoveLocalMessage}
                    />
                )}
            </div>

            <TypingIndicator typingUsers={typingUsers} />

            <MobileChatInput
                key={editingMessage ? `edit-${editingMessage?.id}` : 'new'}
                onSend={handleSendMessage}
                replyingTo={replyingTo}
                cancelReply={cancelReply}
                editingMessage={editingMessage}
                cancelEdit={cancelEdit}
                participantName={participant?.displayName}
                onTyping={startTyping}
                onStopTyping={stopTyping}
                isSending={isSending}
            />
        </div>
    );
};

export default MobileChatWindow;