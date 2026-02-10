import React from "react";
import Image from "next/image";
import { Minus, X } from "lucide-react";
import { Member } from "@/types/chatType/chatType";


interface ChatHeaderProps {
    member: Member;
    onMinimize: () => void;
    onClose: () => void;
}
const ChatHeader: React.FC<ChatHeaderProps> = ({ member, onMinimize, onClose }) => {
    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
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
        <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 border-b border-gray-200 bg-white sm:rounded-t-lg shrink-0">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <div className="relative shrink-0">
                    {member?.avatar ? (
                        <Image
                            src={member?.avatar}
                            alt={member?.name}
                            width={36}
                            height={36}
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-gray-100 shadow-sm"
                        />
                    ) : (
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200">
                            <span className="text-blue-600 font-bold text-xs sm:text-sm">
                                {member?.name?.charAt(0).toUpperCase() || "?"}
                            </span>
                        </div>
                    )}
                    {member?.isActive && !member?.leftAt && (
                        <div className="absolute bottom-0 right-0 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-green-500 border-2 border-white rounded-full" />
                    )}
                </div>
                <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-gray-900 truncate">
                        {member?.name}
                    </h3>
                    <div className="flex items-center gap-1.5">
                        {member?.leftAt ? (
                            <p className="text-[10px] sm:text-xs font-medium text-red-500 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                Left {formatTime(member.leftAt)}
                            </p>
                        ) : (
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                <span className={`w-1.5 h-1.5 rounded-full ${member?.isActive ? "bg-green-500" : "bg-gray-300"}`}></span>
                                {member?.isActive ? "Active now" : "Offline"}
                            </p>
                        )}
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <button
                    onClick={onMinimize}
                    className="hidden sm:block p-1.5 hover:bg-gray-100 rounded-full transition-colors"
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
    );
};

export default ChatHeader;
