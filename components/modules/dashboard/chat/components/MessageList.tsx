import React, { useRef, useEffect, useState } from "react";
import MessageItem from "./MessageItem";
import { Message } from "@/types/chatType/messageType";
import { Member } from "@/types/chatType/chatType";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";

interface MessageListProps {
    messages: Message[];
    member: Member;
    editingMessage: Message | null;
    onReply: (message: Message) => void;
    onEdit: (message: Message) => void;
    onUnsend: (messageId: string) => void;
}

const MessageList: React.FC<MessageListProps> = ({
    messages,
    member,
    editingMessage,
    onReply,
    onEdit,
    onUnsend,
}) => {
    const currentUser = useSelector((state: RootState) => state.user.user);
    const currentUserId = currentUser?.id || "";

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [showDropdownId, setShowDropdownId] = useState<string | null>(null);
    const [dropdownCoords, setDropdownCoords] = useState<{ top: number, left: number } | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current && 
                !dropdownRef.current.contains(event.target as Node) &&
                toggleRef.current &&
                !toggleRef.current.contains(event.target as Node)
            ) {
                setShowDropdownId(null);
                setDropdownCoords(null);
            }
        };

        const handleScroll = () => {
            if (showDropdownId) {
                setShowDropdownId(null);
                setDropdownCoords(null);
            }
        };

        if (showDropdownId) {
            document.addEventListener("mousedown", handleClickOutside);
            window.addEventListener("scroll", handleScroll, true);
            window.addEventListener("resize", handleScroll);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            window.removeEventListener("scroll", handleScroll, true);
            window.removeEventListener("resize", handleScroll);
        };
    }, [showDropdownId]);

    const formatTime = (date: Date) => {
        return new Intl.DateTimeFormat("en-US", {
            weekday: "short",
            hour: "numeric",
            minute: "2-digit",
        }).format(date);
    };

    return (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-3 bg-white">
            {messages.map((message, index) => {
                const isCurrentUser = message?.senderId === currentUserId;
                const showTimestamp =
                    index === 0 ||
                    messages[index - 1]?.timestamp.getTime() !==
                    message?.timestamp.getTime();

                return (
                    <MessageItem
                        key={message?.id}
                        message={message}
                        member={member}
                        isCurrentUser={isCurrentUser}
                        showTimestamp={showTimestamp}
                        formatTime={formatTime}
                        isEditing={editingMessage?.id === message?.id}
                        onReply={onReply}
                        onEdit={onEdit}
                        onUnsend={onUnsend}
                        showDropdownId={showDropdownId}
                        setShowDropdownId={setShowDropdownId}
                        dropdownCoords={dropdownCoords}
                        setDropdownCoords={setDropdownCoords}
                        dropdownRef={dropdownRef}
                        toggleRef={toggleRef}
                    />
                );
            })}
            <div ref={messagesEndRef} />
        </div>
    );
};

export default MessageList;
