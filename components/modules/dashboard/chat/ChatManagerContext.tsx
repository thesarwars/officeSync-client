"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

import { ChatWindow as ChatWindowType } from "./types";
import { ChatParticipant } from "@/types/chatType/chatType";
// import { useDispatch } from "react-redux";
// import { chatApi } from "@/lib/api/chatApi";

interface ChatManagerContextType {
    chatWindows: ChatWindowType[];
    openChat: (chatId: string, participant?: ChatParticipant) => void;
    minimizeChat: (chatId: string) => void;
    closeChat: (chatId: string) => void;
    restoreChat: (chatId: string) => void;
}

const ChatManagerContext = createContext<ChatManagerContextType | undefined>(undefined);

export const ChatManagerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [chatWindows, setChatWindows] = useState<ChatWindowType[]>([]);
    // const dispatch = useDispatch();


    const openChat = (chatId: string, participant?: ChatParticipant) => {
        const existingIndex = chatWindows?.findIndex((w) => w?.memberId === chatId);

        if (existingIndex !== -1) {
            if (chatWindows[existingIndex].isMinimized) {
                setChatWindows((prev) =>
                    prev.map((w, i) =>
                        i === existingIndex ? { ...w, isMinimized: false, participant: participant || w.participant } : w
                    )
                );
            }
        } else {
            setChatWindows((prev) => [...prev, { memberId: chatId, isMinimized: false, participant }]);
        }
    };

    const minimizeChat = (chatId: string) => {
        setChatWindows((prev) =>
            prev.map((w) => (w.memberId === chatId ? { ...w, isMinimized: true } : w))
        );
    };

    const closeChat = (chatId: string) => {
        setChatWindows((prev) => prev.filter((w) => w.memberId !== chatId));
    };

    const restoreChat = (chatId: string) => {
        setChatWindows((prev) =>
            prev.map((w) => (w.memberId === chatId ? { ...w, isMinimized: false } : w))
        );
        
        // Invalidate on restore to ensure fresh status/unread count
        // dispatch(chatApi.util.invalidateTags([
        //     { type: "Chat", id: chatId },
        //     "UnreadCount"
        // ]));
    };

    return (
        <ChatManagerContext.Provider
            value={{ chatWindows, openChat, minimizeChat, closeChat, restoreChat }}
        >
            {children}
        </ChatManagerContext.Provider>
    );
};

export const useChatManagerContext = () => {
    const context = useContext(ChatManagerContext);
    if (!context) {
        throw new Error("useChatManagerContext must be used within ChatManagerProvider");
    }
    return context;
};
