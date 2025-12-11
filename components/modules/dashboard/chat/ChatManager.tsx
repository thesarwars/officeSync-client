"use client";

import React, { useState } from "react";
import { ChatWindow as ChatWindowType } from "./types";
import { demoChats, CURRENT_USER_ID, getUserById } from "./demoData";
import { ChatWindow } from "./ChatWindow";
import { MinimizedChat } from "./MinimizedChat";

export const ChatManager: React.FC = () => {
    const [chatWindows, setChatWindows] = useState<ChatWindowType[]>([]);

    const openChat = (userId: string) => {
        // Check if chat window already exists
        const existingIndex = chatWindows.findIndex(
            (w) => w.memberId === userId
        );

        if (existingIndex !== -1) {
            // If minimized, restore it
            if (chatWindows[existingIndex].isMinimized) {
                setChatWindows((prev) =>
                    prev.map((w, i) =>
                        i === existingIndex ? { ...w, isMinimized: false } : w
                    )
                );
            }
        } else {
            // Open new chat window
            setChatWindows((prev) => [...prev, { memberId: userId, isMinimized: false }]);
        }
    };

    const minimizeChat = (memberId: string) => {
        setChatWindows((prev) =>
            prev.map((w) =>
                w.memberId === memberId ? { ...w, isMinimized: true } : w
            )
        );
    };

    const closeChat = (memberId: string) => {
        setChatWindows((prev) => prev.filter((w) => w.memberId !== memberId));
    };

    const restoreChat = (memberId: string) => {
        setChatWindows((prev) =>
            prev.map((w) =>
                w.memberId === memberId ? { ...w, isMinimized: false } : w
            )
        );
    };

    return (
        <>
            {/* Active Chat Windows */}
            {chatWindows
                .filter((w) => !w.isMinimized)
                .map((chatWindow, index) => {
                    const userId = parseInt(chatWindow.memberId);
                    const user = getUserById(userId);

                    // Find chat between current user and this user
                    const chat = demoChats.find((c) =>
                        (c.members.senderId === CURRENT_USER_ID && c.members.receiverId === userId) ||
                        (c.members.receiverId === CURRENT_USER_ID && c.members.senderId === userId)
                    );

                    // Convert User to Member format
                    const member = user ? {
                        id: user.id.toString(),
                        name: user.name,
                        avatar: user.avatar,
                        isActive: user.isActive
                    } : null;

                    // Convert IMessage[] to Message[] format
                    const messages = (chat?.messages || []).map((m, idx) => ({
                        id: `${chat?.id}-${idx}`,
                        senderId: m.senderId.toString(),
                        text: m.text,
                        timestamp: m.createdAt || new Date()
                    }));

                    if (!member) return null;

                    return (
                        <ChatWindow
                            key={chatWindow.memberId}
                            member={member}
                            messages={messages}
                            onMinimize={() => minimizeChat(chatWindow.memberId)}
                            onClose={() => closeChat(chatWindow.memberId)}
                            position={index}
                        />
                    );
                })}

            {/* Minimized Chats */}
            {chatWindows
                .filter((w) => w.isMinimized)
                .map((chatWindow, index) => {
                    const userId = parseInt(chatWindow.memberId);
                    const user = getUserById(userId);

                    // Convert User to Member format
                    const member = user ? {
                        id: user.id.toString(),
                        name: user.name,
                        avatar: user.avatar,
                        isActive: user.isActive
                    } : null;

                    if (!member) return null;

                    return (
                        <MinimizedChat
                            key={chatWindow.memberId}
                            member={member}
                            onClick={() => restoreChat(chatWindow.memberId)}
                            position={index}
                        />
                    );
                })}
        </>
    );
};

// Export the openChat function to be used by other components
export const useChatManager = () => {
    const [chatWindows, setChatWindows] = useState<ChatWindowType[]>([]);

    const openChat = (memberId: string) => {
        const existingIndex = chatWindows.findIndex(
            (w) => w.memberId === memberId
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
            setChatWindows((prev) => [...prev, { memberId, isMinimized: false }]);
        }
    };

    return { chatWindows, setChatWindows, openChat };
};