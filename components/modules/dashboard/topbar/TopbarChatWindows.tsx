"use client";

import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { ChatWindow } from "../chat/ChatWindow";
import { MinimizedChat } from "../chat/MinimizedChat";
import { ChatWindow as ChatWindowType } from "../chat/types";
import { Chat, ChatParticipant } from "@/types/chatType/chatType";
import { usePresence } from "@/hooks/usePresence";

interface TopbarChatWindowsProps {
    chatWindows: ChatWindowType[];
    chats: Chat[];
    onMinimize: (id: string) => void;
    onClose: (id: string) => void;
    onRestore: (id: string) => void;
}

export const TopbarChatWindows = ({
    chatWindows,
    chats,
    onMinimize,
    onClose,
    onRestore
}: TopbarChatWindowsProps) => {
    const user = useSelector((state: RootState) => state.user.user);
    const { isUserOnline } = usePresence();

    return (
        <>
            {/* Active Chat Windows */}
            {chatWindows
                .filter((w) => !w.isMinimized)
                .map((chatWindow, index) => {
                    const chatId = chatWindow.memberId;
                    const chat = chats.find((c: Chat) => c.id === chatId);

                    // Find the participant: use the specifically passed one, or look in the chat object
                    const participant = chatWindow.participant || 
                                      chat?.participants.find((p: ChatParticipant) => p.id !== user?.id) || 
                                      chat?.participants[0];

                    if (!participant) return null;

                    return (
                        <ChatWindow
                            key={chatWindow.memberId}
                            chatId={chatId}
                            participant={participant}
                            onMinimize={() => onMinimize(chatWindow.memberId)}
                            onClose={() => onClose(chatWindow.memberId)}
                            position={index}
                            unreadCount={chat?.unreadCount || 0}
                            lastMessageSenderId={chat?.lastMessage?.senderId}
                            lastMessageId={chat?.lastMessage?.id}
                        />
                    );
                })}

            {/* Minimized Chats */}
            {chatWindows
                .filter((w) => w.isMinimized)
                .map((chatWindow, index) => {
                    const chatId = chatWindow.memberId;
                    const chat = chats.find((c: Chat) => c.id === chatId);

                    const participant = chatWindow.participant || 
                                      chat?.participants.find((p: ChatParticipant) => p.id !== user?.id) || 
                                      chat?.participants[0];

                    if (!participant) return null;

                    // Convert to Member format for MinimizedChat component
                    const member = {
                        id: participant.id,
                        name: participant.displayName,
                        avatar: participant.avatarUrl,
                        isActive: isUserOnline(participant.id),
                    };

                    return (
                        <MinimizedChat
                            key={chatWindow.memberId}
                            member={member}
                            onClick={() => onRestore(chatWindow.memberId)}
                            position={index}
                        />
                    );
                })}
        </>
    );
};
