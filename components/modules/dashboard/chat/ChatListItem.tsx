import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { BsThreeDots } from "react-icons/bs";
import { AiOutlineDelete } from "react-icons/ai";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { Chat } from "@/types/chatType/chatType";
import { useLeaveChatMutation } from "@/lib/api/chatApi";
import { usePresence } from "@/hooks/usePresence";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";

interface ChatListItemProps {
    chat: Chat;
    onClick: () => void;
    onLeaveSuccess?: (id: string) => void;
}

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

export const ChatListItem = React.memo(({
    chat,
    onClick,
    onLeaveSuccess,
}: ChatListItemProps) => {
    // console.log("ChatListItem rendering")
    const currentUser = useSelector((state: RootState) => state.user.user);
    const [showDropdown, setShowDropdown] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [dropdownCoords, setDropdownCoords] = useState<{ top: number, left: number } | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);

    const [deleteChat, { isLoading: isDeleting }] = useLeaveChatMutation();
    const { isUserOnline } = usePresence();

   
    const isOnline = chat?.type === "direct" && chat?.participants?.some(p => p.id !== currentUser?.id && isUserOnline(p.id));

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current && 
                !dropdownRef.current.contains(event.target as Node) &&
                toggleRef.current &&
                !toggleRef.current.contains(event.target as Node)
            ) {
                setShowDropdown(false);
                setDropdownCoords(null);
            }
        };

        const handleScroll = () => {
            if (showDropdown) {
                setShowDropdown(false);
                setDropdownCoords(null);
            }
        };

        if (showDropdown) {
            document.addEventListener("mousedown", handleClickOutside);
            window.addEventListener("scroll", handleScroll, true);
            window.addEventListener("resize", handleScroll);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            window.removeEventListener("scroll", handleScroll, true);
            window.removeEventListener("resize", handleScroll);
        };
    }, [showDropdown]);

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsDeleteModalOpen(true);
        setShowDropdown(false); 
    };

    const confirmDelete = async () => {
        try {
            await deleteChat(chat.id).unwrap();
            toast.success("Chat deleted successfully");
            onLeaveSuccess?.(chat.id);
            setIsDeleteModalOpen(false);
        } catch (error) {
            toast.error("Failed to delete chat");
            console.error(error);
        }
    };

 

    const lastMessageBody = chat?.lastMessage?.body || "No messages yet";
    
    const otherParticipant = chat?.type === "direct" 
        ? chat?.participants?.find(p => p.id !== currentUser?.id)
        : null;
    const hasLeft = !!otherParticipant?.leftAt;

    // Safety check: Only show as unread if the last message donor is NOT the current user
    const isUnread = chat?.unreadCount > 0 && chat?.lastMessage?.senderId !== currentUser?.id;

    return (
        <div
            onClick={onClick}
            className="group flex items-center gap-2.5 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3 hover:bg-gray-50 cursor-pointer transition-colors relative"
        >
            <div className="relative shrink-0">
                {chat?.displayAvatar ? (
                    <Image
                        src={chat?.displayAvatar}
                        alt={chat?.displayName || "Chat"}
                        width={48}
                        height={48}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border border-gray-100 shadow-sm"
                    />
                ) : (
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200">
                        <span className="text-blue-600 font-bold text-sm sm:text-base">
                            {chat?.displayName?.charAt(0).toUpperCase() || "C"}
                        </span>
                    </div>
                )}
                {isOnline && (
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                )}
            </div>
            
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                        <h4 className={`text-sm text-gray-900 truncate tracking-tight ${isUnread ? "font-bold" : "font-semibold"}`}>
                            {chat?.displayName}
                        </h4>
                        {hasLeft && (
                            <span className="shrink-0 flex items-center gap-1 bg-red-50 text-red-600 text-[10px] px-1.5 py-0.5 rounded font-medium border border-red-100 shadow-sm">
                                <span className="w-1 h-1 bg-red-400 rounded-full" />
                                Left {otherParticipant?.leftAt ? formatTime(otherParticipant?.leftAt) : ""}
                            </span>
                        )}
                    </div>
                    <span className={`text-[10px] sm:text-xs shrink-0 ml-2 ${isUnread ? "text-blue-600 font-bold" : "text-gray-500 font-medium"}`}>
                        {formatTime(chat?.updatedAt)}
                    </span>
                </div>
                
                <div className="flex items-center justify-between gap-2">
                    <p className={`text-[13px] sm:text-sm truncate flex-1 leading-relaxed ${isUnread ? "text-gray-900 font-bold" : "text-gray-500 font-medium"}`}>
                        {lastMessageBody}
                    </p>
                    
                    <div className="flex items-center gap-2 shrink-0">
                        {isUnread && (
                            <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-blue-600 text-white text-[10px] font-bold rounded-full shadow-sm shadow-blue-100">
                                {chat?.unreadCount}
                            </span>
                        )}
                        
                        <div className="md:opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-200">
                            <button
                                ref={toggleRef}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (showDropdown) {
                                        setShowDropdown(false);
                                        setDropdownCoords(null);
                                    } else {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setShowDropdown(true);
                                        setDropdownCoords({ top: rect.bottom, left: rect.right });
                                    }
                                }}
                                className="p-1.5 hover:bg-gray-200 rounded-full transition-colors text-gray-400 hover:text-gray-700 active:bg-gray-300"
                                aria-label="Chat options"
                            >
                                <BsThreeDots className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {showDropdown && dropdownCoords && typeof document !== 'undefined' && createPortal(
                <div
                    ref={dropdownRef}
                    onClick={(e) => e.stopPropagation()}
                    data-portal="true"
                    className="fixed w-44 bg-white border border-gray-100 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] z-9999 py-1.5 animate-in fade-in zoom-in duration-100 origin-top-right scale-95"
                    style={{
                        top: `${dropdownCoords.top + 8}px`,
                        left: `${dropdownCoords.left}px`,
                        transform: 'translateX(-100%)'
                    }}
                >
                    <button
                        onClick={handleDeleteClick}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 active:bg-red-100 transition-colors"
                    >
                        <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                            <AiOutlineDelete className="w-4 h-4" />
                        </div>
                        <span>Leave chat</span>
                    </button>
                </div>,
                document.body
            )}

            <div onClick={(e) => e.stopPropagation()}>
                <DeleteConfirmationModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={confirmDelete}
                    title="Leave Conversation"
                    message={`Are you sure you want to leave this conversation? This will clear the chat from your device. if other users send a new message, your chat will be restored again.`}
                    isLoading={isDeleting}
                />
            </div>
        </div>
    );
});

ChatListItem.displayName = "ChatListItem";
