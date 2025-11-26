"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Minus, X, Send, Paperclip, Smile } from "lucide-react";
import { Member, Message } from "./types";
import { CURRENT_USER_ID } from "./demoData";

interface ChatWindowProps {
    member: Member;
    messages: Message[];
    onMinimize: () => void;
    onClose: () => void;
    position: number;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
    member,
    messages,
    onMinimize,
    onClose,
    position,
}) => {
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

    const formatTime = (date: Date) => {
        return new Intl.DateTimeFormat("en-US", {
            weekday: "short",
            hour: "numeric",
            minute: "2-digit",
        }).format(date);
    };

    const rightPosition = 20 + position * 340;

    return (
        <div
            className="fixed bottom-0 w-96 bg-white border border-gray-200 rounded-t-lg shadow-2xl z-50 flex flex-col mr-5"
            style={{ right: `${rightPosition}px`, height: "500px" }}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white rounded-t-lg">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Image
                            src={member.avatar}
                            alt={member.name}
                            width={36}
                            height={36}
                            className="w-9 h-9 rounded-full object-cover"
                        />
                        {member.isActive && (
                            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
                        )}
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-gray-900">
                            {member.name}
                        </h3>
                        <p className="text-xs text-gray-500">
                            {member.isActive ? "Active now" : "Offline"}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onMinimize}
                        className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Minimize"
                    >
                        <Minus size={18} className="text-gray-600" />
                    </button>
                    <button
                        onClick={onClose}
                        className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Close"
                    >
                        <X size={18} className="text-gray-600" />
                    </button>
                </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
                {messages.map((message, index) => {
                    const isCurrentUser = message.senderId === CURRENT_USER_ID;
                    const showTimestamp =
                        index === 0 ||
                        messages[index - 1].timestamp.getTime() !==
                        message.timestamp.getTime();

                    return (
                        <div key={message.id}>
                            {showTimestamp && (
                                <div className="text-center text-xs text-gray-500 my-2">
                                    {formatTime(message.timestamp)}
                                </div>
                            )}
                            <div
                                className={`flex ${isCurrentUser ? "justify-end" : "justify-start"
                                    }`}
                            >
                                {!isCurrentUser && (
                                    <Image
                                        src={member.avatar}
                                        alt={member.name}
                                        width={28}
                                        height={28}
                                        className="w-7 h-7 rounded-full object-cover mr-2 mt-1"
                                    />
                                )}
                                <div
                                    className={`max-w-[70%] px-4 py-2 rounded-2xl ${isCurrentUser
                                        ? "bg-[#dbeafe] text-gray-900"
                                        : "bg-[#eaeaeb] text-gray-900"
                                        }`}
                                >
                                    <p className="text-sm">{message.text}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 border-t border-gray-200 bg-white">
                <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-full">
                        <input
                            type="text"
                            placeholder="Write your messages"
                            value={messageText}
                            onChange={(e) => setMessageText(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className="flex-1 bg-transparent outline-none text-sm text-gray-900 placeholder-gray-500"
                        />
                        <button
                            onClick={handleSendMessage}
                            className="p-1.5 bg-blue-600 hover:bg-blue-700 rounded-full transition-colors"
                            aria-label="Send message"
                        >
                            <Send size={14} className="text-white" />
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-4 px-2">
                    <button
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Attach file"
                    >
                        <Paperclip size={18} className="text-gray-600" />
                    </button>
                    <button
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Add emoji"
                    >
                        <Smile size={18} className="text-gray-600" />
                    </button>

                </div>
            </div>
        </div>
    );
};
