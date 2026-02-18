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
import { MessageSkeleton } from "./components/MessageSkeleton";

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
        finalizeMessage,
        updateMessageMetadata,
        editMessage,
        deleteMessage,
        startTyping,
        stopTyping,
        isFetchingMessages,
        isLoading: isLoadingMessages,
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
        const latestMsgId = lastMessageId;
        const shouldMarkAsRead = 
            chatId && 
            unreadCount > 0 && 
            lastReadMessageIdRef.current !== latestMsgId &&
            lastMessageSenderId !== currentUser?.id;

        if (shouldMarkAsRead && latestMsgId) {
            lastReadMessageIdRef.current = latestMsgId;
            // console.log(`[ChatWindow] Marking as read: chatId=${chatId}, msgId=${latestMsgId}`);
            markAsRead(latestMsgId);
            
            // Still call API to ensure backend persistence
            markAllAsReadMutation(chatId).unwrap().catch(err => {
                console.error("Failed to mark all as read API:", err);
            });
        }
    }, [chatId, unreadCount, lastMessageId, lastMessageSenderId, currentUser?.id, markAsRead, markAllAsReadMutation]);

    const handleSendMessage = async (text: string, files: File[]) => {
        if (editingMessage) {
            setIsSending(true);
            try {
                let attachmentIds: string[] = [];
                if (files?.length > 0) {
                    const uploadPromises = files?.map(file => {
                        const formData = new FormData();
                        formData.append('file', file);
                        return uploadFile(formData).unwrap();
                    });
                    const responses = await Promise.all(uploadPromises);
                    attachmentIds = responses.map((res: { data?: { id: string }, fileId?: string }) => res.data?.id || res.fileId || "");
                }

                // Use optimistic edit
                const messageId = editingMessage.id;
                setEditingMessage(null);
                
                const result = await editMessage(messageId, text, attachmentIds?.length > 0 ? attachmentIds : undefined, editMessageMutation);
                
                // If edit failed (result returned), we could potentially restore edit mode,
                // but useChatOptimistic already handled the rollback of the message content.
                if (result) {
                    console.log("[ChatWindow] Edit failed, message was rolled back");
                }
            } catch (error) {
                console.error("Failed to edit message:", error);
            } finally {
                setIsSending(false);
            }
            return;
        }

        // New message flow with optimistic UI and background upload
        // Capture clientId from sendMessage to ensure we synchronize correctly with the hook's state
        const clientId = await sendMessage(text, files, replyingTo?.id || undefined);
        if (!clientId) return;

        setReplyingTo(null);

        if (files.length > 0) {
            const uploadResults: string[] = [];
            let hasFailures = false;

            // Orchestrate uploads
            const uploadPromises = files.map(async (file, index) => {
                const tempId = `pending-${clientId}-${index}`;
                try {
                    const formData = new FormData();
                    formData.append('file', file);
                    const res = await uploadFile(formData).unwrap();
                    const fileId = res?.data?.id || res?.fileId;
                    
                    if (fileId) {
                        uploadResults[index] = fileId;
                        updateMessageMetadata(clientId, {
                            uploadingFiles: (prev: { id: string, status: string, fileId?: string }[]) => 
                                Array.isArray(prev) ? prev.map((f) => f.id === tempId ? { ...f, status: 'uploaded', fileId } : f) : prev
                        });
                    } else {
                        // Handle missing fileId gracefully
                        hasFailures = true;
                        updateMessageMetadata(clientId, {
                            uploadingFiles: (prev: { id: string, status: string, fileId?: string }[]) => 
                                Array.isArray(prev) ? prev.map((f) => f.id === tempId ? { ...f, status: 'failed' } : f) : prev
                        });
                    }
                } catch (error) {
                    console.error("Failed to upload file:", error);
                    hasFailures = true;
                    updateMessageMetadata(clientId, {
                        uploadingFiles: (prev: { id: string, status: string, fileId?: string }[]) => 
                            Array.isArray(prev) ? prev.map((f) => f.id === tempId ? { ...f, status: 'failed' } : f) : prev
                    });
                }
            });

            await Promise.all(uploadPromises);

            if (!hasFailures) {
                // All good, finalize
                finalizeMessage(clientId, uploadResults.filter(Boolean));
            } else {
                toast.error("Some files failed to upload. Please retry or remove them.");
            }
        }
    };

    const handleEditMessage = (message: MessageResponse) => {
        setEditingMessage(message);
        setReplyingTo(null);
    };

    const handleUnsendMessage = async (messageId: string) => {
        await deleteMessage(messageId, deleteMessageMutation);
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
        leftAt: participant?.leftAt,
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
                {isLoadingMessages && messages?.length === 0 ? (
                    <MessageSkeleton />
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