import React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { BsReplyFill } from "react-icons/bs";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { FiEdit } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import { Message } from "@/types/chatType/messageType";
import { Member } from "@/types/chatType/chatType";



interface MessageItemProps {
    message: Message;
    member: Member;
    isCurrentUser: boolean;
    showTimestamp: boolean;
    formatTime: (date: Date) => string;
    isEditing: boolean;
    onReply: (message: Message) => void;
    onEdit: (message: Message) => void;
    onUnsend: (messageId: string) => void;
    showDropdownId: string | null;
    setShowDropdownId: (id: string | null) => void;
    dropdownCoords: { top: number; left: number } | null;
    setDropdownCoords: (coords: { top: number; left: number } | null) => void;
    dropdownRef: React.RefObject<HTMLDivElement | null>;
    toggleRef: React.RefObject<HTMLButtonElement | null>;
}

const MessageItem: React.FC<MessageItemProps> = ({
    message,
    member,
    isCurrentUser,
    showTimestamp,
    formatTime,
    isEditing,
    onReply,
    onEdit,
    onUnsend,
    showDropdownId,
    setShowDropdownId,
    dropdownCoords,
    setDropdownCoords,
    dropdownRef,
    toggleRef,
}) => {
    return (
        <div>
            {showTimestamp && (
                <div className="text-center text-xs text-gray-500 my-2">
                    {formatTime(message?.timestamp)}
                </div>
            )}
            <div className={`flex items-end gap-2 ${isCurrentUser ? "flex-row-reverse" : "flex-row"} group relative`}>
                {!isCurrentUser && (
                    member?.avatar ? (
                        <Image
                            src={member.avatar}
                            alt={member?.name || "Member"}
                            width={28}
                            height={28}
                            className="w-7 h-7 rounded-full object-cover mb-1 grow-0"
                        />
                    ) : (
                        <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center mb-1 grow-0 border border-blue-200">
                            <span className="text-blue-600 font-bold text-[10px]">
                                {member?.name?.charAt(0).toUpperCase() || "?"}
                            </span>
                        </div>
                    )
                )}
                <div className={`flex flex-col max-w-[85%] sm:max-w-[70%] ${isCurrentUser ? "items-end" : "items-start"}`}>
                    <div
                        className={`px-3 sm:px-4 py-2 rounded-2xl ${isCurrentUser
                            ? "bg-[#dbeafe] text-gray-900 border border-blue-100"
                            : "bg-[#f3f4f6] text-gray-900 border border-gray-100"
                            } ${isEditing ? "ring-2 ring-blue-400" : ""}`}
                    >
                        <p className="text-sm break-words whitespace-pre-wrap">{message?.text}</p>
                    </div>
                </div>

                <div className={`flex items-center gap-1 ${isCurrentUser ? "flex-row-reverse" : "flex-row"} transition-opacity duration-200 ${showDropdownId === message.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                    <button
                        onClick={() => onReply(message)}
                        className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                        title="Reply"
                    >
                        <BsReplyFill className="w-4 h-4" />
                    </button>
                    {isCurrentUser && (
                        <div className="relative">
                            <button
                                ref={showDropdownId === message?.id ? toggleRef : null}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (showDropdownId === message?.id) {
                                        setShowDropdownId(null);
                                        setDropdownCoords(null);
                                    } else {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setShowDropdownId(message.id);
                                        setDropdownCoords({ top: rect.top, left: rect.left });
                                    }
                                }}
                                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                                title="More"
                            >
                                <HiOutlineDotsVertical className="w-4 h-4" />
                            </button>
                            
                            {showDropdownId === message.id && dropdownCoords && typeof document !== 'undefined' && createPortal(
                                <div
                                    ref={dropdownRef}
                                    className="fixed w-32 bg-white border border-gray-200 rounded-lg shadow-xl z-[9999] py-1 animate-in fade-in zoom-in duration-100"
                                    style={{
                                        top: `${dropdownCoords.top}px`,
                                        left: `${dropdownCoords.left}px`,
                                        transform: 'translateY(-100%) translateY(-4px)'
                                    }}
                                >
                                    <button
                                        onClick={() => onEdit(message)}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        <FiEdit className="w-3.5 h-3.5" />
                                        <span>Edit</span>
                                    </button>
                                    <button
                                        onClick={() => onUnsend(message?.id)}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                    >
                                        <AiOutlineDelete className="w-3.5 h-3.5" />
                                        <span>Unsend</span>
                                    </button>
                                </div>,
                                document.body
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MessageItem;
