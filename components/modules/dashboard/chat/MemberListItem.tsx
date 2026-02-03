import React from "react";
import Image from "next/image";
import { usePresence } from "@/hooks/usePresence";
import { ChatParticipant } from "@/types/chatType/chatType";
import { useCreateDirectChatMutation } from "@/lib/api/chatApi";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface MemberListItemProps {
    member: ChatParticipant;
    existingChatId?: string;
    onSuccess?: (chatId: string, participant?: ChatParticipant) => void;
}

export const MemberListItem: React.FC<MemberListItemProps> = ({
    member,
    existingChatId,
    onSuccess,
}) => {
    const { isUserOnline } = usePresence();
    const [createDirectChat, { isLoading }] = useCreateDirectChatMutation();
    const router = useRouter();
    
    const isOnline = isUserOnline(member?.id);

    const handleClick = async () => {
        // If chat already exists, just open it
        if (existingChatId) {
            if (onSuccess) {
                onSuccess(existingChatId);
            } else {
                router.push(`/chat/${existingChatId}`);
            }
            return;
        }

        // For new chats
        try {
            // On desktop (where onSuccess is used to open ChatWindow), we can open "instantly"
            // by passing the member as a temporary participant
            if (onSuccess && window.innerWidth >= 1024) { // 1024 is 'lg' breakpoint
                onSuccess(member.id, member);
                
                // Still create the chat in the background
                createDirectChat(member.id).unwrap().catch(err => {
                    console.error("Failed to create chat in background:", err);
                    toast.error("Failed to initialize chat");
                });
            } else {
                // On mobile or if no onSuccess, wait for creation
                const chat = await createDirectChat(member?.id).unwrap();
                if (onSuccess) {
                    onSuccess(chat?.id);
                } else {
                    router.push(`/chat/${chat?.id}`);
                }
            }
        } catch (error) {
            toast.error("Failed to start chat");
            console.error(error);
        }
    };

    return (
        <div
            onClick={handleClick}
            className={`flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 hover:bg-gray-50 cursor-pointer transition-colors ${isLoading ? "opacity-50 pointer-events-none" : ""}`}
        >
            <div className="relative shrink-0">
                {member?.avatarUrl ? (
                    <Image
                        src={member?.avatarUrl}
                        alt={member?.displayName}
                        width={48}
                        height={48}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border border-gray-100 shadow-sm"
                    />
                ) : (
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200">
                        <span className="text-blue-600 font-bold text-sm sm:text-base">
                            {member?.displayName?.charAt(0).toUpperCase() || "?"}
                        </span>
                    </div>
                )}
                {isOnline && (
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                )}
            </div>
            <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-gray-900 truncate">
                    {member?.displayName}
                </h4>
                <p className="text-[11px] sm:text-xs font-medium">
                    {isOnline ? (
                        <span className="text-green-600">Active now</span>
                    ) : (
                        <span className="text-gray-400">Offline</span>
                    )}
                </p>
            </div>
            {isLoading && (
                <div className="shrink-0">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
            )}
        </div>
    );
};