import React, { useState, useRef, useEffect } from "react";
import { Send, Paperclip, Smile, X } from "lucide-react";
import EmojiPicker, { EmojiClickData, Theme } from "emoji-picker-react";
import { MessageResponse } from "@/types/chatType/messageType";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import FilePreview from "./FilePreview";

interface MobileChatInputProps {
    onSend: (text: string, files: File[]) => void;
    replyingTo: MessageResponse | null;
    cancelReply: () => void;
    editingMessage: MessageResponse | null;
    cancelEdit: () => void;
    participantName: string;
    onTyping?: () => void;
    onStopTyping?: () => void;
    isSending?: boolean;
}

const MobileChatInput = ({
    onSend,
    replyingTo,
    cancelReply,
    editingMessage,
    cancelEdit,
    onTyping,
    onStopTyping,
    isSending,
}: MobileChatInputProps) => {
    const currentUser = useSelector((state: RootState) => state.user.user);
    const currentUserId = currentUser?.id;
    const [messageText, setMessageText] = useState(editingMessage?.body || "");
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-grow textarea height
    const autoResize = () => {
        const el = textareaRef.current;
        if (el) {
            el.style.height = "auto";
            el.style.height = `${el.scrollHeight}px`;
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

 
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSend = () => {
        if (messageText.trim() || selectedFiles.length > 0) {
            onSend(messageText, selectedFiles);
            setMessageText("");
            setSelectedFiles([]);
            setShowEmojiPicker(false);
            if (textareaRef.current) {
                textareaRef.current.style.height = "auto";
            }
        }
    };



    const onEmojiClick = (emojiData: EmojiClickData) => {
        setMessageText((prev: string) => prev + emojiData.emoji);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setSelectedFiles((prev) => [...prev, ...files]);
        }
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const removeFile = (index: number) => {
        setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="bg-white border-t border-gray-100 px-4 pt-3 pb-safe min-h-[85px] transition-all duration-300">
            {/* Reply Preview */}
            {replyingTo && (
                <div className="mb-3 p-3 bg-gray-50 rounded-2xl flex items-center justify-between border border-gray-100 animate-in slide-in-from-bottom-2 duration-200">
                    <div className="min-w-0 border-l-4 border-blue-500 pl-3">
                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-wider mb-0.5">
                            Replying to {replyingTo?.senderId === currentUserId ? "yourself" : replyingTo?.sender?.displayName}
                        </p>
                        <p className="text-sm text-gray-500 truncate">{replyingTo?.body}</p>
                    </div>
                    <button onClick={cancelReply} className="p-2 bg-gray-200/50 hover:bg-gray-200 rounded-full transition-colors ml-4">
                        <X size={14} className="text-gray-500" />
                    </button>
                </div>
            )}

            {/* Edit Preview */}
            {editingMessage && (
                <div className="mb-3 p-3 bg-blue-50 rounded-2xl flex items-center justify-between border border-blue-100 animate-in slide-in-from-bottom-2 duration-200">
                    <div className="min-w-0 border-l-4 border-blue-600 pl-3">
                        <p className="text-[10px] font-black text-blue-700 uppercase tracking-wider mb-0.5">Editing message</p>
                        <p className="text-sm text-gray-600 truncate">{editingMessage?.body}</p>
                    </div>
                    <button onClick={cancelEdit} className="p-2 bg-blue-100/50 hover:bg-blue-100 rounded-full transition-colors ml-4">
                        <X size={14} className="text-blue-600" />
                    </button>
                </div>
            )}

            {/* File Previews */}
            {selectedFiles?.length > 0 && (
                <div className="mb-3">
                    <FilePreview files={selectedFiles} onRemove={removeFile} />
                </div>
            )}

            <div className="flex items-end gap-3 pb-3">
                <div className="flex-1 bg-gray-100 rounded-[24px] px-4 py-2 flex items-end gap-2 transition-all focus-within:bg-gray-200/50">
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="p-1.5 text-gray-500 hover:text-blue-600 active:scale-95 transition-all mb-px"
                    >
                        <Paperclip size={20} />
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        multiple
                        className="hidden"
                    />
                    
                    <textarea
                        ref={textareaRef}
                        value={messageText}
                        onChange={(e) => {
                            setMessageText(e.target.value);
                            onTyping?.();
                            autoResize();
                        }}
                        onKeyDown={handleKeyDown}
                        onBlur={onStopTyping}
                        placeholder="Type a message..."
                        rows={1}
                        className="flex-1 bg-transparent border-none focus:ring-0 focus:outline-none text-sm py-1.5 max-h-32 resize-none placeholder:text-gray-400 font-medium leading-5 min-w-0 wrap-break-word"
                        style={{ height: 'auto' }}
                    />

                    <div className="relative shrink-0">
                        <button 
                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                            className={`p-1.5 transition-all active:scale-95 mb-px ${showEmojiPicker ? "text-yellow-500" : "text-gray-500 hover:text-yellow-500"}`}
                        >
                            <Smile size={20} />
                        </button>
                        {showEmojiPicker && (
                            <div 
                                ref={emojiPickerRef}
                                className="absolute bottom-full right-[-50px] mb-3 z-9999 shadow-2xl origin-bottom-right scale-95 sm:scale-100"
                            >
                                <EmojiPicker
                                    onEmojiClick={onEmojiClick}
                                    theme={Theme.LIGHT}
                                    width={280}
                                    height={360}
                                    lazyLoadEmojis={true}
                                    searchDisabled={true}
                                    skinTonesDisabled={true}
                                />
                            </div>
                        )}
                    </div>
                </div>

                <button
                    onClick={handleSend}
                    disabled={(!messageText.trim() && selectedFiles?.length === 0) || isSending}
                    className={`p-3 rounded-full transition-all shadow-lg active:scale-90 flex items-center justify-center min-w-[48px] min-h-[48px] ${
                        (!messageText.trim() && selectedFiles?.length === 0) || isSending
                            ? "bg-gray-200 text-gray-400 shadow-none"
                            : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-200"
                    }`}
                >
                    {isSending ? (
                         <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <Send size={20} fill="currentColor" />
                    )}
                </button>
            </div>
        </div>
    );
};

export default MobileChatInput;