import React from "react";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { ChatParticipant } from "@/types/chatType/chatType";
import { usePresenceContext } from "@/providers/presence-provider";

interface MobileChatHeaderProps {
    participant: ChatParticipant;
    onBack: () => void;
}

const MobileChatHeader: React.FC<MobileChatHeaderProps> = ({
    participant,
    onBack,
}) => {
    const { isUserOnline } = usePresenceContext();
    const isOnline = isUserOnline(participant?.id);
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
        <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white shadow-sm z-10">
            <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                    onClick={onBack}
                    className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors shrink-0"
                    aria-label="Back to chats"
                >
                    <ArrowLeft size={20} className="text-gray-700" />
                </button>
                <div className="relative shrink-0">
                    {participant?.avatarUrl ? (
                        <Image
                            src={participant?.avatarUrl}
                            alt={participant?.displayName}
                            width={40}
                            height={40}
                            className="w-10 h-10 rounded-full object-cover shadow-sm border border-gray-100"
                        />
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200">
                            <span className="text-blue-600 font-bold text-base">
                                {participant?.displayName?.charAt(0).toUpperCase() || "?"}
                            </span>
                        </div>
                    )}
                    {isOnline && !participant?.leftAt && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                    )}
                </div>
                <div className="min-w-0 flex-1 ml-1">
                    <h2 className="font-bold text-base text-gray-900 truncate tracking-tight">
                        {participant?.displayName}
                    </h2>
                    {participant?.leftAt ? (
                        <p className="text-[10px] sm:text-xs font-medium text-red-500 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                            Left {formatTime(participant?.leftAt)}
                        </p>
                    ) : (
                        <p className="text-[10px] sm:text-xs font-medium text-gray-500 flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-green-500" : "bg-gray-300"}`}></span>
                            {isOnline ? "Active now" : "Offline"}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MobileChatHeader;
