/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { useGetChatByIdQuery, useEditMessageMutation, useDeleteMessageMutation } from "@/lib/api/chatApi";
import { useUploadFileMutation } from "@/lib/api/fileApi";
import { useChat } from "@/hooks/useChat";
import { MessageResponse } from "@/types/chatType/messageType";
import { ChatParticipant } from "@/types/chatType/chatType";
import MobileChatHeader from "./components/MobileChatHeader";
import MobileMessageList from "./components/MobileMessageList";
import MobileChatInput from "./components/MobileChatInput";
import TypingIndicator from "./components/TypingIndicator";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface MobileChatWindowProps {
    chatId: string;
}

export const MobileChatWindow: React.FC<MobileChatWindowProps> = ({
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

    const {
        messages: socketMessages,
        typingUsers,
        sendMessage,
        startTyping,
        stopTyping,
        markAsRead,
    } = useChat(chatId, currentUserId);

    const [replyingTo, setReplyingTo] = useState<MessageResponse | null>(null);
    const [editingMessage, setEditingMessage] = useState<MessageResponse | null>(null);
    const [showOptionsId, setShowOptionsId] = useState<string | null>(null);
    const [dropdownCoords, setDropdownCoords] = useState<{ top: number, left: number } | null>(null);
    
    const optionsRef = useRef<HTMLDivElement>(null);
    const optionsToggleRef = useRef<HTMLButtonElement>(null);

    // Mark as read when messages arrive or window is open
    useEffect(() => {
        if (socketMessages.length > 0) {
            const lastMsg = socketMessages[socketMessages.length - 1];
            if (lastMsg.senderId !== currentUserId && !lastMsg.readBy.includes(currentUserId)) {
                markAsRead(lastMsg.id);
            }
        }
    }, [socketMessages, currentUserId, markAsRead]);

    const participant = useMemo(() => {
        if (!chat || !currentUserId) return null;
        return chat.participants.find((p: ChatParticipant) => p.id !== currentUserId) || chat.participants[0];
    }, [chat, currentUserId]);

    const handleSendMessage = async (text: string, files: File[]) => {
        if (editingMessage) {
            try {
                await editMessageMutation({
                    chatId,
                    messageId: editingMessage.id,
                    data: { body: text }
                }).unwrap();
                setEditingMessage(null);
            } catch (error:any) {
                console.log(error);
                toast.error("Failed to update message");
            }
        } else {
            let attachmentUrls: string[] = [];
            
            if (files.length > 0) {
                const uploadToast = toast.loading(`Uploading ${files.length} file(s)...`);
                try {
                    const uploadPromises = files.map(file => {
                        const formData = new FormData();
                        formData.append("file", file);
                        return uploadFile(formData).unwrap();
                    });
                    
                    const results = await Promise.all(uploadPromises);
                    attachmentUrls = results?.map(res => res?.url || res?.data?.url);
                    toast.dismiss(uploadToast);
                } catch (error) {
                     console.log(error);
                    toast.error("File upload failed", { id: uploadToast });
                    return;
                }
            }

            sendMessage(text, attachmentUrls, replyingTo?.id);
            setReplyingTo(null);
        }
    };

    const handleUnsendMessage = async (message: MessageResponse) => {
        try {
            await deleteMessageMutation({ chatId, messageId: message?.id }).unwrap();
            setShowOptionsId(null);
        } catch (error:any) {
             console.log(error);
            toast.error("Failed to delete message");
        }
    };

    const handleBack = () => {
        router.push("/chats");
    };

    if (isLoadingChat) {
        return (
            <div className="h-full flex items-center justify-center bg-white">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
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

            <MobileMessageList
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
            />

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
            />
        </div>
    );
};