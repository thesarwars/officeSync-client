import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { BsReplyFill, BsCheckAll } from "react-icons/bs";
import { MdOutlineCheck } from "react-icons/md";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { FiEdit } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import { MessageResponse } from "@/types/chatType/messageType";
import Image from "next/image";
import FilePreviewModal from "./FilePreviewModal";
import AttachmentRenderer from "@/components/shared/AttachmentRenderer";
import { linkifyText } from "@/lib/utils/linkifyUtils";

interface MobileMessageItemProps {
    message: MessageResponse;
    isCurrentUser: boolean;
    showTimestamp: boolean;
    formatTime: (date: Date) => string;
    isEditing: boolean;
    onReply: (message: MessageResponse) => void;
    onEdit: (message: MessageResponse) => void;
    onUnsend: (message: MessageResponse) => void;
    showOptionsId: string | null;
    setShowOptionsId: (id: string | null) => void;
    dropdownCoords: { top: number; left: number } | null;
    setDropdownCoords: (coords: { top: number; left: number } | null) => void;
    optionsToggleRef: React.RefObject<HTMLButtonElement | null>;
    optionsRef: React.RefObject<HTMLDivElement | null>;
}

const MobileMessageItem: React.FC<MobileMessageItemProps> = ({
    message,
    isCurrentUser,
    showTimestamp,
    formatTime,
    isEditing,
    onReply,
    onEdit,
    onUnsend,
    showOptionsId,
    setShowOptionsId,
    dropdownCoords,
    setDropdownCoords,
    optionsToggleRef,
    optionsRef,
}) => {
    const [previewFileId, setPreviewFileId] = useState<string | null>(null);
    const messageDate = useMemo(() => new Date(message.createdAt), [message.createdAt]);

    return (
        <div className="w-full">
            {previewFileId && (
                <FilePreviewModal 
                    fileId={previewFileId} 
                    onClose={() => setPreviewFileId(null)} 
                />
            )}
            {showTimestamp && (
                <div className="text-center text-[10px] font-bold text-gray-400 my-4 uppercase tracking-widest">
                    {formatTime(messageDate)}
                </div>
            )}
            <div
                className={`flex items-end gap-2 mb-1 ${isCurrentUser ? "flex-row-reverse" : "flex-row"} animate-in slide-in-from-bottom-1 duration-200`}
            >
                {!isCurrentUser && (
                    <div className="shrink-0 mb-1">
                        {message?.sender?.avatarUrl ? (
                            <Image
                                src={message?.sender?.avatarUrl}
                                alt={message?.sender?.displayName}
                                width={28}
                                height={28}
                                className="w-7 h-7 rounded-full object-cover mb-1 grow-0"
                            />
                        ) : (
                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center mb-1 grow-0 border border-blue-200">
                                <span className="text-blue-600 font-bold text-[10px]">
                                    {message?.sender?.displayName?.charAt(0).toUpperCase() || "?"}
                                </span>
                            </div>
                        )}
                    </div>
                )}

                <div className={`flex flex-col max-w-[75%] ${isCurrentUser ? "items-end" : "items-start"}`}>
                    {/* Reply Preview */}
                    {message?.replyTo && (
                        <div className={`mb-[-8px] px-3 py-2 pb-4 rounded-t-xl text-xs max-w-full truncate ${
                            isCurrentUser ? "bg-blue-700/50 text-blue-50 ml-auto" : "bg-gray-100 text-gray-500"
                        } opacity-80 scale-[0.98] origin-bottom`}>
                            <p className="font-bold text-[10px] uppercase opacity-70">
                                {message?.replyTo?.senderId === message?.senderId ? "Themselves" : message?.replyTo?.sender?.displayName}
                            </p>
                            <p className="truncate italic">&quot;{linkifyText(message?.replyTo?.body, isCurrentUser)}&quot;</p>
                        </div>
                    )}

                    <div className={`flex items-center gap-2 ${isCurrentUser ? "flex-row-reverse" : "flex-row"}`}>
                        <div
                            className={`px-4 py-2.5 rounded-2xl shadow-sm text-sm sm:text-base relative group ${isCurrentUser
                                ? "bg-blue-600 text-white rounded-br-none"
                                : "bg-white text-gray-900 border border-gray-100 rounded-bl-none"
                                } ${isEditing ? "ring-2 ring-blue-400 ring-offset-2" : ""} transition-all duration-200`}
                        >
                            {/* Attachments */}
                            {message?.attachments && message?.attachments?.length > 0 && (
                                <div className="flex flex-col gap-2 mb-2 w-[180px] xs:w-[200px] sm:w-[240px] max-w-full">
                                    {message?.attachments?.map((fileId, idx) => (
                                        <AttachmentRenderer
                                            key={idx}
                                            fileId={fileId}
                                            onPreview={() => setPreviewFileId(fileId)}
                                        />
                                    ))}
                                </div>
                            )}

                            <p className="wrap-break-word font-medium leading-relaxed text-xs sm:text-sm">{linkifyText(message?.body, isCurrentUser)}</p>
                            
                            {message?.isEdited && (
                                <span className={`text-[8px] sm:text-[9px] mt-1 block opacity-60 text-right ${isCurrentUser ? "text-blue-100" : "text-gray-400"}`}>
                                    (edited)
                                </span>
                            )}
                            
                            <div className={`flex items-center gap-1 mt-0.5 ${isCurrentUser ? "justify-end opacity-70" : "justify-start opacity-50"}`}>
                                 <span className="text-[8px] sm:text-[9px]">
                                    {formatTime(messageDate)}
                                </span>
                                {isCurrentUser && (
                                    message?.readByInfo?.isReadByAll ? (
                                        <BsCheckAll className="w-3 h-3 sm:w-4 sm:h-4 text-blue-300" />
                                    ) : message?.deliveredTo && message?.deliveredTo?.length > 0 ? (
                                        <BsCheckAll className="w-3 h-3 sm:w-4 sm:h-4 text-white/70" />
                                    ) : (
                                        <MdOutlineCheck className="w-3 h-3 sm:w-4 sm:h-4 text-white/70" />
                                    )
                                )}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className={`flex items-center gap-0.5 self-center ${isCurrentUser ? "flex-row-reverse" : "flex-row"}`}>
                            <button
                                onClick={() => onReply(message)}
                                className="p-1 sm:p-1.5 hover:bg-gray-100 active:bg-gray-200 rounded-full transition-colors text-gray-400 hover:text-blue-600"
                                title="Reply"
                            >
                                <BsReplyFill className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </button>
                            
                            {isCurrentUser && (
                                <div className="relative">
                                    <button
                                        ref={showOptionsId === message?.id ? optionsToggleRef : null}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (showOptionsId === message?.id) {
                                                setShowOptionsId(null);
                                                setDropdownCoords(null);
                                            } else {
                                                const rect = e.currentTarget.getBoundingClientRect();
                                                setShowOptionsId(message?.id);
                                                setDropdownCoords({ top: rect.top, left: rect.left });
                                            }
                                        }}
                                        className={`p-1 sm:p-1.5 rounded-full transition-colors ${showOptionsId === message?.id ? "bg-gray-200 text-gray-900" : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"}`}
                                        title="More"
                                    >
                                        <HiOutlineDotsVertical className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </button>
                                    {showOptionsId === message?.id && dropdownCoords && typeof document !== 'undefined' && createPortal(
                                        <div
                                            ref={optionsRef}
                                            className="fixed w-36 bg-white border border-gray-100 rounded-xl shadow-2xl z-[9999] py-1.5 animate-in fade-in zoom-in duration-100 origin-bottom"
                                            style={{
                                                top: `${dropdownCoords.top}px`,
                                                left: `${dropdownCoords.left}px`,
                                                transform: isCurrentUser ? 'translateY(-100%) translateY(-10px) translateX(-10%)' : 'translateY(-100%) translateY(-10px) translateX(-90%)'
                                            }}
                                        >
                                            <button
                                                onClick={() => {
                                                    setShowOptionsId(null);
                                                    setDropdownCoords(null);
                                                    onEdit(message);
                                                }}
                                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors"
                                            >
                                                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                                    <FiEdit className="w-4 h-4" />
                                                </div>
                                                <span>Edit</span>
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setShowOptionsId(null);
                                                    setDropdownCoords(null);
                                                    onUnsend(message);
                                                }}
                                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 active:bg-red-100 transition-colors"
                                            >
                                                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                                                    <AiOutlineDelete className="w-4 h-4" />
                                                </div>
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
            </div>
        </div>
    );
};

export default MobileMessageItem;
