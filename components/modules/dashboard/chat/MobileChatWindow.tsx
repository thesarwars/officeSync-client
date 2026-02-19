/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { useGetChatByIdQuery, useEditMessageMutation, useDeleteMessageMutation, useMarkAllMessagesAsReadMutation } from "@/lib/api/chatApi";
import { useUploadFileMutation } from "@/lib/api/fileApi";
import { useChat } from "@/hooks/useChat";
import { MessageResponse } from "@/types/chatType/messageType";
import { ChatParticipant } from "@/types/chatType/chatType";
import MobileChatHeader from "./components/MobileChatHeader";
import MobileMessageList from "./components/MobileMessageList";
import MobileChatInput from "./components/MobileChatInput";
import TypingIndicator from "./components/TypingIndicator";
import { MessageSkeleton } from "./components/MessageSkeleton";
import { toast } from "sonner";

interface MobileChatWindowProps {
    chatId: string;
}

const MobileChatWindow: React.FC<MobileChatWindowProps> = ({
    chatId,
}) => {
    const router = useRouter();
    const currentUser = useSelector((state: RootState) => state.user.user);
    const currentUserId = currentUser?.id || "";

    // API fetches
    const { data: chat, isLoading: isLoadingChat } = useGetChatByIdQuery(chatId);
    
    const [uploadFile] = useUploadFileMutation();
    const [editMessageMutation] = useEditMessageMutation();
    const [deleteMessageMutation] = useDeleteMessageMutation();
    const [markAllAsReadMutation] = useMarkAllMessagesAsReadMutation();

    const {
        messages: socketMessages,
        typingUsers,
        sendMessage,
        finalizeMessage,
        updateMessageMetadata,
        startTyping,
        stopTyping,
        isFetchingMessages,
        isLoading: isLoadingMessages,
        hasMore,
        loadMore,
        markAsRead,
        editMessage,
        deleteMessage,
    } = useChat(chatId, currentUserId);

    const [replyingTo, setReplyingTo] = useState<MessageResponse | null>(null);
    const [editingMessage, setEditingMessage] = useState<MessageResponse | null>(null);
    const [showOptionsId, setShowOptionsId] = useState<string | null>(null);
    const [dropdownCoords, setDropdownCoords] = useState<{ top: number, left: number } | null>(null);
    
    const optionsRef = useRef<HTMLDivElement>(null);
    const optionsToggleRef = useRef<HTMLButtonElement>(null);
    const lastReadMessageIdRef = useRef<string | null>(null);

    // Mark as read when chat opens or new messages arrive
    useEffect(() => {
        const lastMessageId = chat?.lastMessage?.id;
        const unreadCount = chat?.unreadCount || 0;
        const lastSenderId = chat?.lastMessage?.senderId;

        const shouldMarkAsRead = 
            chatId && 
            unreadCount > 0 && 
            lastReadMessageIdRef.current !== lastMessageId &&
            lastSenderId !== currentUserId;

        if (shouldMarkAsRead && lastMessageId) {
            lastReadMessageIdRef.current = lastMessageId;
            // console.log(`[MobileChatWindow] Emitting chat:read for messageId: ${lastMessageId}`);
            markAsRead(lastMessageId);
            
            // Still call API to ensure backend persistence
            markAllAsReadMutation(chatId).unwrap().catch(err => {
                console.error("Failed to mark all as read API:", err);
            });
        }
    }, [chatId, chat?.unreadCount, chat?.lastMessage?.id, chat?.lastMessage?.senderId, currentUserId, markAsRead, markAllAsReadMutation]);

    const participant = useMemo(() => {
        if (!chat || !currentUserId) return null;
        return chat?.participants?.find((p: ChatParticipant) => p?.id !== currentUserId) || chat?.participants[0];
    }, [chat, currentUserId]);

    const [isSending, setIsSending] = useState(false);

    const handleSendMessage = async (text: string, files: File[]) => {
        if (editingMessage) {
            setIsSending(true);
            try {
                let attachmentIds: string[] = [];
                if (files?.length > 0) {
                    const uploadPromises = files.map(file => {
                        const formData = new FormData();
                        formData.append('file', file);
                        return uploadFile(formData).unwrap();
                    });
                    const responses = await Promise.all(uploadPromises);
                    attachmentIds = responses?.map((res: any) => res?.data?.id || res?.fileId || "");
                }

                // Use optimistic edit
                const messageId = editingMessage?.id;
                setEditingMessage(null);

                const result = await editMessage(messageId, text, attachmentIds?.length > 0 ? attachmentIds : undefined, editMessageMutation);
                if (result) {
                    console.log("[MobileChatWindow] Edit failed, message was rolled back");
                }
            } catch (error) {
                console.error("Failed to edit message:", error);
            } finally {
                setIsSending(false);
            }
            return;
        }

        // New message flow with optimistic UI
        // Capture clientId from sendMessage for synchronization
        const clientId = await sendMessage(text, files, replyingTo?.id || undefined);
        if (!clientId) return;

        setReplyingTo(null);

        if (files.length > 0) {
            const uploadResults: string[] = [];
            let hasFailures = false;

            const uploadPromises = files.map(async (file, index) => {
                const tempId = `pending-${clientId}-${index}`;
                try {
                    const formData = new FormData();
                    formData.append('file', file);
                    const res = await uploadFile(formData).unwrap();
                    const fileId = res.data?.id || res?.fileId;
                    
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
                                Array.isArray(prev) ? prev?.map((f) => f?.id === tempId ? { ...f, status: 'failed' } : f) : prev
                        });
                    }
                } catch (error) {
                    console.error("Failed to upload file:", error);
                    hasFailures = true;
                    updateMessageMetadata(clientId, {
                        uploadingFiles: (prev: { id: string, status: string, fileId?: string }[]) => 
                            Array.isArray(prev) ? prev?.map((f) => f?.id === tempId ? { ...f, status: 'failed' } : f) : prev
                    });
                }
            });

            await Promise.all(uploadPromises);

            if (!hasFailures) {
                finalizeMessage(clientId, uploadResults.filter(Boolean));
            } else {
                toast.error("Some files failed to upload. Please retry or remove them.");
            }
        }
    };

    const handleUnsendMessage = async (message: MessageResponse) => {
        await deleteMessage(message.id, deleteMessageMutation);
        setShowOptionsId(null);
    };

    const handleBack = () => {
        router.push("/chats");
    };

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
                        onReply={setReplyingTo}
                        onEdit={(msg) => {
                            setEditingMessage(msg);
                            setShowOptionsId(null);
                        }}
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
                    />
                )}
            </div>

            <TypingIndicator typingUsers={typingUsers} />

            <MobileChatInput
                key={editingMessage ? `edit-${editingMessage?.id}` : 'new'}
                onSend={handleSendMessage}
                replyingTo={replyingTo}
                cancelReply={() => setReplyingTo(null)}
                editingMessage={editingMessage}
                cancelEdit={() => setEditingMessage(null)}
                participantName={participant?.displayName}
                onTyping={startTyping}
                onStopTyping={stopTyping}
                isSending={isSending}
            />
        </div>
    );
};

export default MobileChatWindow;