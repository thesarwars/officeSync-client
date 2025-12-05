import React from "react";
import Image from "next/image";
import { User, IChat } from "./types";

interface ChatListItemProps {
    chat: IChat;
    user: User;
    onClick: () => void;
}

export const ChatListItem: React.FC<ChatListItemProps> = ({
    chat,
    user,
    onClick,
}) => {
    const formatTime = (date?: Date) => {
        if (!date) return "";
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            return new Intl.DateTimeFormat("en-US", {
                hour: "numeric",
                minute: "2-digit",
            }).format(date);
        } else if (days === 1) {
            return "Yesterday";
        } else if (days < 7) {
            return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
        } else {
            return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
        }
    };

    return (
        <div
            onClick={onClick}
            className="flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 hover:bg-gray-50 cursor-pointer transition-colors"
        >
            <div className="relative shrink-0">
                <Image
                    src={user.avatar}
                    alt={user.name}
                    width={48}
                    height={48}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                />
                {user.isActive && (
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full" />
                )}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-sm text-gray-900 truncate">
                        {user.name}
                    </h4>
                    <span className="text-xs text-gray-500 ml-2 shrink-0">
                        {formatTime(chat.updatedAt)}
                    </span>
                </div>
                <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500 truncate flex-1">
                        {chat.lastMessage || "No messages yet"}
                    </p>
                    {chat.unreadCount && chat.unreadCount > 0 ? (
                        <span className="ml-2 px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full shrink-0">
                            {chat.unreadCount}
                        </span>
                    ) : null}
                </div>
            </div>
        </div>
    );
};
