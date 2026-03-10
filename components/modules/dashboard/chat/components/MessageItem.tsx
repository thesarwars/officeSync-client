import React, { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { BsReplyFill, BsCheckAll } from "react-icons/bs";
import { MdOutlineCheck } from "react-icons/md";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { FiEdit, FiFile } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import { MessageResponse } from "@/types/chatType/messageType";
import { Member } from "@/types/chatType/chatType";
import FilePreviewModal from "./FilePreviewModal";
import AttachmentRenderer from "@/components/shared/AttachmentRenderer";
import { linkifyText } from "@/lib/utils/linkifyUtils";

interface MessageItemProps {
    message: MessageResponse;
    member: Member;
    isCurrentUser: boolean;
    showTimestamp: boolean;
    formatTime: (date: Date) => string;
    isEditing: boolean;
    onReply: (message: MessageResponse) => void;
    onEdit: (message: MessageResponse) => void;
    onUnsend: (messageId: string) => void;
    onRetryUpload?: (clientId: string) => void;
    onRemoveLocalMessage?: (clientId: string) => void;
    showDropdownId: string | null;
    setShowDropdownId: (id: string | null) => void;
    dropdownCoords: { top: number; left: number } | null;
    setDropdownCoords: (coords: { top: number; left: number } | null) => void;
    dropdownRef: React.RefObject<HTMLDivElement | null>;
    toggleRef: React.RefObject<HTMLButtonElement | null>;
}

const MessageItem = React.memo(({
    message,
    member,
    isCurrentUser,
    showTimestamp,
    formatTime,
    isEditing,
    onReply,
    onEdit,
    onUnsend,
    onRetryUpload,
    onRemoveLocalMessage,
    showDropdownId,
    setShowDropdownId,
    dropdownCoords,
    setDropdownCoords,
    dropdownRef,
    toggleRef,
}: MessageItemProps) => {
    // console.log("MessageItem rendering")
    const [previewFileId, setPreviewFileId] = useState<string | null>(null);

    return (
        <>
            {previewFileId && (
                <FilePreviewModal 
                    fileId={previewFileId} 
                    onClose={() => setPreviewFileId(null)} 
                />
            )}
            <div>
                {showTimestamp && (
                    <div className="text-center text-xs text-gray-500 my-2">
                        {formatTime(new Date(message?.createdAt))}
                    </div>
                )}
                <div className={`flex items-end gap-2 ${isCurrentUser ? "flex-row-reverse" : "flex-row"} group relative`}>
                    {!isCurrentUser && (
                        member?.avatar ? (
                            <Image
                                src={member?.avatar}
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
                                className={`px-3 sm:px-4 py-2.5 rounded-2xl shadow-sm relative group ${isCurrentUser
                                    ? "bg-blue-600 text-white rounded-br-none"
                                    : "bg-white text-gray-900 border border-gray-100 rounded-bl-none"
                                    } ${isEditing ? "ring-2 ring-blue-400 ring-offset-2" : ""} transition-all duration-200`}
                            >
                                {/* Attachments */}
                                {((message?.attachments && message?.attachments?.length > 0) || message?.metadata?.uploadingFiles) && (
                                    <div className="flex flex-col gap-2 mb-2 w-[240px] max-w-full">
                                        {/* Active Attachments */}
                                        {message?.attachments?.map((fileId, idx) => (
                                            <AttachmentRenderer
                                                key={`idx-${fileId}-${idx}`}
                                                fileId={fileId}
                                                onPreview={() => setPreviewFileId(fileId)}
                                            />
                                        ))}

                                        {/* Uploading Files (Optimistic) */}
                                    {message?.metadata?.uploadingFiles?.map((file, idx) => (
                                        <div key={`uploading-${file?.id}-${idx}`} className="rounded-lg overflow-hidden border border-gray-200 bg-gray-50 p-2 flex items-center gap-2 relative">
                                            <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center shrink-0">
                                                {file?.status === 'uploading' ? (
                                                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                                                ) : file?.status === 'failed' ? (
                                                    <div className="text-red-500 text-xs font-bold">!</div>
                                                ) : (
                                                    <FiFile className="text-gray-400" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] text-gray-600 truncate">{file?.name}</p>
                                                {file?.status === 'uploading' && (
                                                    <div className="w-full h-1 bg-gray-200 rounded-full mt-1 overflow-hidden">
                                                        <div className="h-full bg-blue-500 animate-pulse" style={{ width: '100%' }} />
                                                    </div>
                                                )}
                                                {file?.status === 'failed' && (
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-[9px] text-red-500 font-medium">Failed</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                                {/* Failed status for text messages or shared file failure */}
                                {(message?.metadata?.failed || message?.metadata?.uploadingFiles?.some((f: { status: string }) => f.status === 'failed')) && (
                                    <div className="flex flex-col gap-2 mb-2">
                                        {message?.metadata?.failed && !message?.metadata?.uploadingFiles?.some((f: { status: string }) => f.status === 'failed') && (
                                            <div className="flex items-center gap-2">
                                                <div className="w-5 h-5 bg-red-100/20 rounded flex items-center justify-center shrink-0">
                                                    <span className="text-red-200 text-xs font-bold font-mono italic">!</span>
                                                </div>
                                                <span className="text-[10px] text-red-200 font-medium">Message failed to send</span>
                                            </div>
                                        )}
                                        
                                        <div className={`flex items-center gap-3 px-1 py-1 mt-1 border-t ${isCurrentUser ? "border-white/20" : "border-gray-100"}`}>
                                            <button 
                                                onClick={() => message.clientId && onRetryUpload?.(message.clientId)}
                                                className={`text-[10px] font-bold ${isCurrentUser ? "text-white" : "text-blue-600"} hover:underline flex items-center gap-1`}
                                            >
                                                Retry All
                                            </button>
                                            <button 
                                                onClick={() => message.clientId && onRemoveLocalMessage?.(message.clientId)}
                                                className={`text-[10px] font-bold ${isCurrentUser ? "text-red-200" : "text-red-600"} hover:underline flex items-center gap-1`}
                                            >
                                                Remove Message
                                            </button>
                                        </div>
                                    </div>
                                )}
                                
                                <p className="text-sm wrap-break-word whitespace-pre-wrap leading-relaxed">
                                    {linkifyText(message?.body, isCurrentUser)}
                                </p>

                                {message?.isEdited && (
                                    <span className={`text-[9px] mt-1 block opacity-70 text-right ${isCurrentUser ? "text-blue-50" : "text-gray-500"}`}>
                                        (edited)
                                    </span>
                                )}

                                <div className={`flex items-center gap-1 mt-1 ${isCurrentUser ? "justify-end opacity-70" : "justify-start opacity-50"}`}>
                                    <span className="text-[9px]">
                                        {new Date(message?.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    {isCurrentUser && (
                                        message.readByInfo?.isReadByAll ? (
                                            <BsCheckAll className="w-3.5 h-3.5 text-cyan-400" />
                                        ) : message?.deliveredTo && message.deliveredTo?.length > 0 ? (
                                            <BsCheckAll className="w-3.5 h-3.5 text-white" />
                                        ) : (
                                            <MdOutlineCheck className="w-3.5 h-3.5 text-white/95" />
                                        )
                                    )}
                                </div>
                            </div>

                            <div className={`flex items-center gap-1 ${isCurrentUser ? "flex-row-reverse" : "flex-row"} transition-all duration-200 ${showDropdownId === message?.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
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
                                                    setShowDropdownId(message?.id);
                                                    setDropdownCoords({ top: rect.top, left: rect.left });
                                                }
                                            }}
                                            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                                            title="More"
                                        >
                                            <HiOutlineDotsVertical className="w-4 h-4" />
                                        </button>

                                        {showDropdownId === message?.id && dropdownCoords && typeof document !== 'undefined' && createPortal(
                                            <div
                                                ref={dropdownRef}
                                                className="fixed w-32 bg-white border border-gray-200 rounded-lg shadow-xl z-9999 py-1 animate-in fade-in zoom-in duration-100"
                                                style={{
                                                    top: `${dropdownCoords.top}px`,
                                                    left: `${dropdownCoords.left}px`,
                                                    transform: 'translateY(-100%) translateY(-4px)'
                                                }}
                                            >
                                                <button
                                                    onClick={() => {
                                                        setShowDropdownId(null);
                                                        setDropdownCoords(null);
                                                        onEdit(message);
                                                    }}
                                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                                >
                                                    <FiEdit className="w-3.5 h-3.5" />
                                                    <span>Edit</span>
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setShowDropdownId(null);
                                                        setDropdownCoords(null);
                                                        onUnsend(message?.id);
                                                    }}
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
                </div>
            </div>
        </>
    );
});

MessageItem.displayName = "MessageItem";

export default MessageItem;
