import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { BsReplyFill, BsCheckAll } from "react-icons/bs";
import { MdOutlineCheck } from "react-icons/md";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { FiEdit, FiFile } from "react-icons/fi";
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
    onUnsend: (messageId: string) => void;
    showOptionsId: string | null;
    setShowOptionsId: (id: string | null) => void;
    dropdownCoords: { top: number; left: number } | null;
    setDropdownCoords: (coords: { top: number; left: number } | null) => void;
    optionsToggleRef: React.RefObject<HTMLButtonElement | null>;
    optionsRef: React.RefObject<HTMLDivElement | null>;
    onRetryUpload?: (clientId: string) => void;
    onRemoveLocalMessage?: (clientId: string) => void;
}

const MobileMessageItem = React.memo(({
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
    onRetryUpload,
    onRemoveLocalMessage,
}: MobileMessageItemProps) => {
    // console.log("MobileMessageItem rendering")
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
                            {((message?.attachments && message?.attachments?.length > 0) || message?.metadata?.uploadingFiles || message?.metadata?.failed) && (
                                <div className="flex flex-col gap-2 mb-2 w-[180px] xs:w-[200px] sm:w-[240px] max-w-full">
                                    {/* Failed status for text messages */}
                                    {message?.metadata?.failed && !message?.metadata?.uploadingFiles?.some((f: { status: string }) => f.status === 'failed') && (
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="w-5 h-5 bg-red-100/20 rounded flex items-center justify-center shrink-0">
                                                <span className="text-red-200 text-xs font-bold font-mono">!</span>
                                            </div>
                                            <span className="text-[10px] text-red-200 font-medium">Message failed to send</span>
                                        </div>
                                    )}
                                    {/* Active Attachments */}
                                    {message?.attachments?.map((fileId, idx) => (
                                        <AttachmentRenderer
                                            key={`idx-${fileId}-${idx}`}
                                            fileId={fileId}
                                            onPreview={() => setPreviewFileId(fileId)}
                                        />
                                    ))}

                                    {/* Uploading Files (Optimistic) */}
                                    {message?.metadata?.uploadingFiles?.map((file: { id: string, name: string, status: string }, idx: number) => (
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
                                                        <span className="text-[9px] text-red-500 font-medium whitespace-nowrap">Failed</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    
                                    {/* Shared Action Buttons for failures */}
                                    {(message?.metadata?.failed || message?.metadata?.uploadingFiles?.some((f: { status: string }) => f.status === 'failed')) && (
                                        <div className="flex items-center gap-3 px-1 py-1 mt-1 border-t border-white/20">
                                            <button 
                                                onClick={() => message.clientId && onRetryUpload?.(message.clientId)}
                                                className="text-[10px] font-bold text-white hover:underline flex items-center gap-1"
                                            >
                                                Retry All
                                            </button>
                                            <button 
                                                onClick={() => message.clientId && onRemoveLocalMessage?.(message.clientId)}
                                                className="text-[10px] font-bold text-red-200 hover:text-red-100 hover:underline flex items-center gap-1"
                                            >
                                                Remove Message
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            <p className="wrap-break-word font-medium leading-relaxed text-xs sm:text-sm">{linkifyText(message?.body, isCurrentUser)}</p>
                            
                            {message?.isEdited && (
                                <span className={`text-[8px] sm:text-[9px] mt-1 block opacity-70 text-right ${isCurrentUser ? "text-blue-50" : "text-gray-500"}`}>
                                    (edited)
                                </span>
                            )}
                            
                            <div className={`flex items-center gap-1 mt-0.5 ${isCurrentUser ? "justify-end opacity-70" : "justify-start opacity-50"}`}>
                                 <span className="text-[8px] sm:text-[9px]">
                                    {formatTime(messageDate)}
                                </span>
                                {isCurrentUser && (
                                    message?.readByInfo?.isReadByAll ? (
                                        <BsCheckAll className="w-3 h-3 sm:w-4 sm:h-4 text-cyan-400" />
                                    ) : message?.deliveredTo && message?.deliveredTo?.length > 0 ? (
                                        <BsCheckAll className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                                    ) : (
                                        <MdOutlineCheck className="w-3 h-3 sm:w-4 sm:h-4  text-white/95" />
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
                                            className="fixed w-36 bg-white border border-gray-100 rounded-xl shadow-2xl z-9999 py-1.5 animate-in fade-in zoom-in duration-100 origin-bottom"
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
                                                    onUnsend(message?.id);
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
});

MobileMessageItem.displayName = "MobileMessageItem";

export default MobileMessageItem;
