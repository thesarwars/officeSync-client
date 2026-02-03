"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { ChatWindow as ChatWindowType } from "./types";
import { ChatWindow } from "./ChatWindow";
import { MinimizedChat } from "./MinimizedChat";
import { useGetChatByIdQuery } from "@/lib/api/chatApi";
import { usePresence } from "@/hooks/usePresence";

export const ChatManager: React.FC = () => {
    const [chatWindows, setChatWindows] = useState<ChatWindowType[]>([]);
    const currentUser = useSelector((state: RootState) => state.user.user);

    // openChat removed as it's unused in this component and available via useChatManager hook

    const minimizeChat = (chatId: string) => {
        setChatWindows((prev) =>
            prev.map((w) =>
                w.memberId === chatId ? { ...w, isMinimized: true } : w
            )
        );
    };

    const closeChat = (chatId: string) => {
        setChatWindows((prev) => prev.filter((w) => w.memberId !== chatId));
    };

    const restoreChat = (chatId: string) => {
        setChatWindows((prev) =>
            prev.map((w) =>
                w.memberId === chatId ? { ...w, isMinimized: false } : w
            )
        );
    };

    return (
        <>
            {/* Active Chat Windows */}
            {chatWindows
                .filter((w) => !w.isMinimized)
                .map((chatWindow, index) => (
                    <ActiveChatWindow
                        key={chatWindow?.memberId}
                        chatId={chatWindow?.memberId}
                        position={index}
                        onMinimize={() => minimizeChat(chatWindow?.memberId)}
                        onClose={() => closeChat(chatWindow?.memberId)}
                        currentUserId={currentUser?.id}
                    />
                ))}

            {/* Minimized Chats */}
            {chatWindows
                .filter((w) => w.isMinimized)
                .map((chatWindow, index) => (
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
}> = ({ chatId, position, onMinimize, onClose, currentUserId }) => {
    const { data: chat, isLoading } = useGetChatByIdQuery(chatId);

    if (isLoading || !chat) {
        return (
            <div
                className="fixed bottom-0 w-80 md:w-96 bg-white border border-gray-200 rounded-t-lg shadow-2xl z-50 h-[500px] flex items-center justify-center"
                style={{ right: `${20 + position * 340}px` }}
            >
                <p className="text-gray-500">Loading chat...</p>
            </div>
        );
    }

    // Get the other participant (for direct chats)
    const otherParticipant = chat?.participants?.find((p: { id: string }) => p.id !== currentUserId);

    if (!otherParticipant) return null;

    return (
        <ChatWindow
            chatId={chatId}
            participant={otherParticipant}
            onMinimize={onMinimize}
            onClose={onClose}
            position={position}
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