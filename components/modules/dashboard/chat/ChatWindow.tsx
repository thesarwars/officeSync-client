"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { ChatParticipant } from "@/types/chatType/chatType";
import { MessageResponse } from "@/types/chatType/messageType";
import { useChat } from "@/hooks/useChat";
import { useEditMessageMutation, useDeleteMessageMutation } from "@/lib/api/chatApi";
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
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
    chatId,
    participant,
    onMinimize,
    onClose,
    position,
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
    } = useChat(chatId, currentUser?.id || "");

    const [editMessageMutation] = useEditMessageMutation();
    const [deleteMessageMutation] = useDeleteMessageMutation();

    const handleSendMessage = async (text: string) => {
        if (editingMessage) {
            try {
                await editMessageMutation({
                    chatId,
                    messageId: editingMessage.id,
                    data: { body: text }
                }).unwrap();
                setEditingMessage(null);
            } catch {
                toast.error("Failed to update message");
            }
        } else {
            await sendMessage(text, [], replyingTo?.id);
            setReplyingTo(null);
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

    // Convert MessageResponse[] to Message[] format for compatibility
    const formattedMessages = messages.map((msg) => ({
        id: msg?.id,
        senderId: msg?.senderId,
        text: msg?.body,
        timestamp: new Date(msg?.createdAt),
    }));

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

            <MessageList
                messages={formattedMessages}
                member={member}
                editingMessage={editingMessage ? {
                    id: editingMessage?.id,
                    senderId: editingMessage?.senderId,
                    text: editingMessage?.body,
                    timestamp: new Date(editingMessage?.createdAt),
                } : null}
                onReply={(msg) => {
                    const originalMsg = messages.find(m => m.id === msg.id);
                    if (originalMsg) setReplyingTo(originalMsg);
                }}
                onEdit={(msg) => {
                    const originalMsg = messages.find(m => m.id === msg.id);
                    if (originalMsg) handleEditMessage(originalMsg);
                }}
                onUnsend={handleUnsendMessage}
            />

            <TypingIndicator typingUsers={typingUsers} />

            <ChatInput 
              key={editingMessage?.id || "new-message"} 
                onSend={handleSendMessage}
                replyingTo={replyingTo ? {
                    id: replyingTo?.id,
                    senderId: replyingTo?.senderId,
                    text: replyingTo?.body,
                    timestamp: new Date(replyingTo?.createdAt),
                } : null}
                cancelReply={cancelReply}
                editingMessage={editingMessage ? {
                    id: editingMessage?.id,
                    senderId: editingMessage?.senderId,
                    text: editingMessage?.body,
                    timestamp: new Date(editingMessage?.createdAt),
                } : null}
                cancelEdit={cancelEdit}
                member={member}
                onTyping={startTyping}
                onStopTyping={stopTyping}
            />
        </div>
    );
};