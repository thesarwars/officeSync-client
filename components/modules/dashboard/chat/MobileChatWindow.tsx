"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Send, Paperclip, Smile, MoreVertical } from "lucide-react";
import { User, IMessage, IChat } from "./types";
import { CURRENT_USER_ID } from "./demoData";

interface MobileChatWindowProps {
    chat: IChat;
    user: User;
    messages: IMessage[];
}

export const MobileChatWindow: React.FC<MobileChatWindowProps> = ({
    chat,
    user,
    messages,
}) => {
    const router = useRouter();
    const [messageText, setMessageText] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = () => {
        if (messageText.trim()) {
            // In future, this will call API
            console.log("Sending message:", messageText);
            setMessageText("");
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const formatTime = (date?: Date) => {
        if (!date) return "";
        return new Intl.DateTimeFormat("en-US", {
            weekday: "short",
            hour: "numeric",
            minute: "2-digit",
        }).format(date);
    };

    const handleBack = () => {
        router.push("/chats");
    };

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Header - Fixed */}
            <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                    <button
                        onClick={handleBack}
                        className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors shrink-0"
                        aria-label="Back to chats"
                    >
                        <ArrowLeft size={20} className="text-gray-700" />
                    </button>
                    <div className="relative shrink-0">
                        <Image
                            src={user.avatar}
                            alt={user.name}
                            width={40}
                            height={40}
                            className="w-10 h-10 rounded-full object-cover"
                        />
                        {user.isActive && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h2 className="font-semibold text-base text-gray-900 truncate">
                            {user.name}
                        </h2>
                        <p className="text-xs text-gray-500">
                            {user.isActive ? "Active now" : "Offline"}
                        </p>
                    </div>
                </div>
                <button
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors shrink-0"
                    aria-label="More options"
                >
                    <MoreVertical size={20} className="text-gray-700" />
                </button>
            </div>

            {/* Messages Body - Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <Image
                                src={user.avatar}
                                alt={user.name}
                                width={80}
                                height={80}
                                className="w-20 h-20 rounded-full object-cover"
                            />
                        </div>
                        <p className="text-gray-900 font-semibold mb-1">Start a conversation</p>
                        <p className="text-gray-500 text-sm">
                            Send a message to {user.name}
                        </p>
                    </div>
                ) : (
                    messages.map((message, index) => {
                        const isCurrentUser = message.senderId === CURRENT_USER_ID;
                        const showTimestamp =
                            index === 0 ||
                            (messages[index - 1].createdAt && message.createdAt &&
                                messages[index - 1].createdAt!.getTime() !==
                                message.createdAt!.getTime());

                        return (
                            <div key={`${message.chatId}-${index}`}>
                                {showTimestamp && message.createdAt && (
                                    <div className="text-center text-xs text-gray-500 my-3">
                                        {formatTime(message.createdAt)}
                                    </div>
                                )}
                                <div
                                    className={`flex ${isCurrentUser ? "justify-end" : "justify-start"
                                        }`}
                                >
                                    {!isCurrentUser && (
                                        <Image
                                            src={user.avatar}
                                            alt={user.name}
                                            width={28}
                                            height={28}
                                            className="w-7 h-7 rounded-full object-cover mr-2 mt-1 shrink-0"
                                        />
                                    )}
                                    <div
                                        className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${isCurrentUser
                                            ? "bg-blue-600 text-white"
                                            : "bg-white text-gray-900 border border-gray-200"
                                            }`}
                                    >
                                        <p className="text-sm wrap-break-word">{message.text}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area - Fixed */}
            <div className="shrink-0 p-3 border-t border-gray-200 bg-white">
                <div className="flex items-center gap-2">
                    <button
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors shrink-0"
                        aria-label="Attach file"
                    >
                        <Paperclip size={20} className="text-gray-600" />
                    </button>
                    <div className="flex-1 flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-gray-100 rounded-full min-w-0">
                        <input
                            type="text"
                            placeholder="Type a message..."
                            value={messageText}
                            onChange={(e) => setMessageText(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className="flex-1 bg-transparent outline-none text-sm text-gray-900 placeholder-gray-500 min-w-0"
                        />
                        <button
                            className="p-1 hover:bg-gray-200 rounded-full transition-colors shrink-0"
                            aria-label="Add emoji"
                        >
                            <Smile size={18} className="text-gray-600" />
                        </button>
                    </div>
                    <button
                        onClick={handleSendMessage}
                        disabled={!messageText.trim()}
                        className={`p-2.5 rounded-full transition-colors shrink-0 ${messageText.trim()
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "bg-gray-200"
                            }`}
                        aria-label="Send message"
                    >
                        <Send
                            size={18}
                            className={messageText.trim() ? "text-white" : "text-gray-400"}
                        />
                    </button>
                </div>
            </div>
        </div>
    );
};