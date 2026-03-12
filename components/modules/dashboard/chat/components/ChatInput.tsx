import React, { useState, useRef, useEffect } from "react";
import { Send, Paperclip, Smile, X } from "lucide-react";
import EmojiPicker, { EmojiClickData, Theme } from "emoji-picker-react";
import { MessageResponse } from "@/types/chatType/messageType";
import { Member } from "@/types/chatType/chatType";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import FilePreview from "./FilePreview";

interface ChatInputProps {
    onSend: (text: string, files: File[]) => void;
    replyingTo: MessageResponse | null;
    cancelReply: () => void;
    editingMessage: MessageResponse | null;
    cancelEdit: () => void;
    member: Member;
    onTyping?: () => void;
    onStopTyping?: () => void;
    isSending?: boolean;
}

const ChatInput = ({
    onSend,
    replyingTo,
    cancelReply,
    editingMessage,
    cancelEdit,
    member,
    onTyping,
    onStopTyping,
    isSending,
}: ChatInputProps) => {
    const currentUser = useSelector((state: RootState) => state.user.user);
    const currentUserId = currentUser?.id || "";
  
    const [messageText, setMessageText] = useState(editingMessage?.body || "");
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);

  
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
        <div className="shrink-0">
            {/* Reply Preview */}
            {replyingTo && (
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-blue-600 truncate">
                            Replying to {replyingTo?.senderId === currentUserId ? "yourself" : member?.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{replyingTo?.body}</p>
                    </div>
                    <button onClick={cancelReply} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
                        <X size={14} className="text-gray-500" />
                    </button>
                </div>
            )}

            {/* Edit Preview */}
            {editingMessage && (
                <div className="px-4 py-2 bg-blue-50 border-t border-blue-100 flex items-center justify-between">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-blue-600">Editing message</p>
                        <p className="text-xs text-gray-500 truncate">{editingMessage?.body}</p>
                    </div>
                    <button onClick={cancelEdit} className="p-1 hover:bg-blue-100 rounded-full transition-colors">
                        <X size={14} className="text-blue-500" />
                    </button>
                </div>
            )}

            <FilePreview files={selectedFiles} onRemove={removeFile} />

            <div className="p-2.5 sm:p-3 border-t border-gray-200 bg-white relative">
                <div className="flex items-end gap-2 mb-2">
                    <div className="flex-1 flex items-end gap-2 px-3 py-2 bg-gray-100 rounded-[20px] focus-within:ring-1 focus-within:ring-blue-100 transition-shadow min-h-[40px]">
                        <textarea
                            ref={textareaRef}
                            placeholder="Write your messages"
                            value={messageText}
                            rows={1}
                            onChange={(e) => {
                                setMessageText(e.target.value);
                                onTyping?.();
                                autoResize();
                            }}
                            onKeyDown={handleKeyDown}
                            onBlur={() => onStopTyping?.()}
                            className="flex-1 bg-transparent outline-none text-sm text-gray-900 placeholder-gray-500 resize-none max-h-32 leading-5 py-1 min-w-0 wrap-break-word"
                            style={{ height: "auto" }}
                        />
                        <button
                        onClick={handleSend}
                        disabled={(!messageText.trim() && selectedFiles.length === 0) || isSending}
                        className={`p-2 rounded-full transition-all ${(!messageText.trim() && selectedFiles.length === 0) || isSending
                            ? "text-gray-300 cursor-not-allowed"
                            : "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg active:scale-95"
                            }`}
                    >
                        {isSending ? (
                             <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <Send size={20} />
                        )}
                    </button>
                    </div>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 px-2">
                    <input
                        type="file"
                        multiple
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors group"
                    >
                        <Paperclip size={18} className="text-gray-600 group-hover:text-blue-600" />
                    </button>
                    
                    <div className="relative">
                        <button
                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                            className="p-1 hover:bg-gray-100 rounded-full transition-colors group"
                        >
                            <Smile size={18} className="text-gray-600 group-hover:text-yellow-500" />
                        </button>
                        
                        {showEmojiPicker && (
                            <div 
                                ref={emojiPickerRef}
                                className="absolute bottom-full left-0 mb-2 z-9999 shadow-2xl"
                            >
                                <EmojiPicker
                                    onEmojiClick={onEmojiClick}
                                    theme={Theme.LIGHT}
                                    width={300}
                                    height={400}
                                    lazyLoadEmojis={true}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatInput;