"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { ChatWindow as ChatWindowType } from "./types";
import { ChatWindow } from "./ChatWindow";
import { MinimizedChat } from "./MinimizedChat";
import { useGetChatByIdQuery } from "@/lib/api/chatApi";
import { usePresence } from "@/hooks/usePresence";
import { ChatParticipant } from "@/types/chatType/chatType";

import { useChatManagerContext } from "./ChatManagerContext";

export const ChatManager: React.FC = () => {
    const { chatWindows, minimizeChat, closeChat, restoreChat } = useChatManagerContext();
    const currentUser = useSelector((state: RootState) => state.user.user);

    return (
        <>
            {/* Active Chat Windows */}
            {chatWindows
                ?.filter((w) => !w?.isMinimized)
                ?.map((chatWindow, index) => (
                    <ActiveChatWindow
                        key={chatWindow?.memberId}
                        chatId={chatWindow?.memberId}
                        participant={chatWindow?.participant}
                        position={index}
                        onMinimize={() => minimizeChat(chatWindow?.memberId)}
                        onClose={() => closeChat(chatWindow?.memberId)}
                        currentUserId={currentUser?.id}
                    />
                ))}

            {/* Minimized Chats */}
            {chatWindows
                ?.filter((w) => w.isMinimized)
                ?.map((chatWindow, index) => (
                    <MinimizedChatWindow
                        key={chatWindow?.memberId}
                        chatId={chatWindow?.memberId}
                        position={index}
                        onClick={() => restoreChat(chatWindow?.memberId)}
                        currentUserId={currentUser?.id}
                    />
                ))}
        </>
    );
};

// Separate component to handle API fetching for each active chat window
const ActiveChatWindow: React.FC<{
    chatId: string;
    position: number;
    onMinimize: () => void;
    onClose: () => void;
    currentUserId?: string;
    participant?: ChatParticipant;
}> = ({ chatId, position, onMinimize, onClose, currentUserId, participant: initialParticipant }) => {
    const { data: chat, isLoading } = useGetChatByIdQuery(chatId);

    // Get the other participant
    const otherParticipant = chat?.participants?.find((p: { id: string }) => p?.id !== currentUserId) || initialParticipant;

    if (isLoading && !otherParticipant) {
        return (
            <div
                className="fixed bottom-0 w-80 md:w-96 bg-white border border-gray-200 rounded-t-lg shadow-2xl z-50 h-[500px] flex items-center justify-center transition-all duration-300"
                style={{ right: `${20 + position * 340}px` }}
            >
                <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <p className="text-gray-500 text-sm animate-pulse">Loading chat...</p>
                </div>
            </div>
        );
    }

    if (!otherParticipant) return null;

    return (
        <ChatWindow
            chatId={chatId}
            participant={otherParticipant}
            onMinimize={onMinimize}
            onClose={onClose}
            position={position}
            unreadCount={chat?.unreadCount}
            lastMessageId={chat?.lastMessage?.id}
            lastMessageSenderId={chat?.lastMessage?.senderId}
        />
    );
};

// Separate component for minimized chat windows
const MinimizedChatWindow: React.FC<{
    chatId: string;
    position: number;
    onClick: () => void;
    currentUserId?: string;
}> = ({ chatId, position, onClick, currentUserId }) => {
    const { isUserOnline } = usePresence();
    const { data: chat } = useGetChatByIdQuery(chatId);

    if (!chat) return null;

    // Get the other participant
    const otherParticipant = chat?.participants?.find((p: { id: string }) => p?.id !== currentUserId);

    if (!otherParticipant) return null;

    // Convert to Member format for MinimizedChat component
    const member = {
        id: otherParticipant?.id,
        name: otherParticipant?.displayName,
        avatar: otherParticipant?.avatarUrl,
        isActive: isUserOnline(otherParticipant?.id),
    };

    return (
        <MinimizedChat
            member={member}
            onClick={onClick}
            position={position}
        />
    );
};

// Export the openChat function to be used by other components
export const useChatManager = () => {
    const [chatWindows, setChatWindows] = useState<ChatWindowType[]>([]);

    const openChat = (chatId: string) => {
        const existingIndex = chatWindows?.findIndex(
            (w) => w.memberId === chatId
        );

        if (existingIndex !== -1) {
            if (chatWindows[existingIndex].isMinimized) {
                setChatWindows((prev) =>
                    prev.map((w, i) =>
                        i === existingIndex ? { ...w, isMinimized: false } : w
                    )
                );
            }
        } else {
            setChatWindows((prev) => [...prev, { memberId: chatId, isMinimized: false }]);
        }
    };

    return { chatWindows, setChatWindows, openChat };
};