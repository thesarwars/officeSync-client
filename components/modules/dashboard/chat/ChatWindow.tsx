"use client";

import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { ChatParticipant } from "@/types/chatType/chatType";
import { MessageResponse } from "@/types/chatType/messageType";
import { useChat } from "@/hooks/useChat";
import { useEditMessageMutation, useDeleteMessageMutation, useMarkAllMessagesAsReadMutation } from "@/lib/api/chatApi";
import { useUploadFileMutation } from "@/lib/api/fileApi";
import { usePresence } from "@/hooks/usePresence";
import { toast } from "sonner";
import ChatHeader from "./components/ChatHeader";
import MessageList from "./components/MessageList";
import ChatInput from "./components/ChatInput";
import TypingIndicator from "./components/TypingIndicator";

interface ChatWindowProps {
    chatId: string;
    participant: ChatParticipant;
    onMinimize: () => void;
    onClose: () => void;
    position: number;
    unreadCount?: number;
    lastMessageSenderId?: string;
    lastMessageId?: string;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
    chatId,
    participant,
    onMinimize,
    onClose,
    position,
    unreadCount = 0,
    lastMessageSenderId,
    lastMessageId,
}) => {
    const currentUser = useSelector((state: RootState) => state.user.user);
    const [replyingTo, setReplyingTo] = useState<MessageResponse | null>(null);
    const [editingMessage, setEditingMessage] = useState<MessageResponse | null>(null);
    
    const {
        messages,
        typingUsers,
        sendMessage,
        startTyping,
        stopTyping,
        isFetchingMessages,
        hasMore,
        loadMore,
        markAsRead,
    } = useChat(chatId, currentUser?.id || "");

    const [editMessageMutation] = useEditMessageMutation();
    const [deleteMessageMutation] = useDeleteMessageMutation();
    const [markAllAsReadMutation] = useMarkAllMessagesAsReadMutation();
    const [uploadFile] = useUploadFileMutation();

    const [isSending, setIsSending] = useState(false);
    const lastReadMessageIdRef = React.useRef<string | null>(null);

    // Mark as read when chat opens or new messages arrive
    useEffect(() => {
        const shouldMarkAsRead = 
            chatId && 
            unreadCount > 0 && 
            lastReadMessageIdRef.current !== lastMessageId &&
            lastMessageSenderId !== currentUser?.id;

        if (shouldMarkAsRead && lastMessageId) {
            lastReadMessageIdRef.current = lastMessageId;
            console.log(`[ChatWindow] Emitting chat:read for messageId: ${lastMessageId}`);
            markAsRead(lastMessageId);
            
            // Still call API to ensure backend persistence
            markAllAsReadMutation(chatId).unwrap().catch(err => {
                console.error("Failed to mark all as read API:", err);
            });
        }
    }, [chatId, unreadCount, lastMessageId, markAsRead, markAllAsReadMutation, lastMessageSenderId, currentUser?.id]);

    const handleSendMessage = async (text: string, files: File[]) => {
        setIsSending(true);
        try {
            let attachmentIds: string[] = [];

            // Upload files if any
            if (files.length > 0) {
                const uploadPromises = files.map(file => {
                    const formData = new FormData();
                    formData.append('file', file);
                    return uploadFile(formData).unwrap();
                });
                const responses = await Promise.all(uploadPromises);
                attachmentIds = responses.map((res: { fileId: string }) => res.fileId);
            }

            if (editingMessage) {
                await editMessageMutation({
                    chatId,
                    messageId: editingMessage.id,
                    data: { 
                        body: text,
                        attachments: [...(editingMessage.attachments || []), ...attachmentIds]
                    }
                }).unwrap();
                setEditingMessage(null);
            } else {
                await sendMessage(text, attachmentIds, replyingTo?.id);
                setReplyingTo(null);
            }
        } catch (error) {
            console.error("Failed to send message:", error);
            toast.error("Failed to send message");
        } finally {
            setIsSending(false);
        }
    };

    const handleEditMessage = (message: MessageResponse) => {
        setEditingMessage(message);
        setReplyingTo(null);
    };

    const handleUnsendMessage = async (messageId: string) => {
        try {
            await deleteMessageMutation({ chatId, messageId }).unwrap();
        } catch (error) {
            console.log(error);
            toast.error("Failed to delete message");
        }
    };

    const cancelReply = () => setReplyingTo(null);
    const cancelEdit = () => setEditingMessage(null);

    const { isUserOnline } = usePresence();

    // Convert to Member format for compatibility with existing components
    const member = {
        id: participant?.id,
        name: participant?.displayName,
        avatar: participant?.avatarUrl,
        isActive: isUserOnline(participant?.id),
    };

    // Responsive positioning
    const rightPosition = 20 + position * 340;

    return (
        <div
            className="fixed bottom-0 inset-x-0 sm:inset-x-auto sm:w-80 md:w-96 bg-white border border-gray-200 sm:rounded-t-lg shadow-2xl z-50 flex flex-col h-[calc(100vh-4rem)] sm:h-[500px]"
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
                {isFetchingMessages && messages.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center bg-gray-50/30">
                        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-2" />
                        <p className="text-xs text-gray-400 font-medium">Loading messages...</p>
                    </div>
                ) : (
                    <MessageList
                        key={chatId}
                        chatId={chatId}
                        messages={messages}
                        member={member}
                        editingMessage={editingMessage}
                        onReply={(msg) => setReplyingTo(msg)}
                        onEdit={(msg) => handleEditMessage(msg)}
                        onUnsend={handleUnsendMessage}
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