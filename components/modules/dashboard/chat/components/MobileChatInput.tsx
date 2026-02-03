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
}

const MobileChatInput: React.FC<MobileChatInputProps> = ({
    onSend,
    replyingTo,
    cancelReply,
    editingMessage,
    cancelEdit,
    participantName,
    onTyping,
    onStopTyping,
}) => {
    const currentUser = useSelector((state: RootState) => state?.user?.user);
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
        if (messageText.trim() || selectedFiles?.length > 0) {
            onSend(messageText, selectedFiles);
            setMessageText("");
            setSelectedFiles([]);
            setShowEmojiPicker(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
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
        <div className="shrink-0 bg-white border-t border-gray-100 pb-safe">
            {/* Reply Preview */}
            {replyingTo && (
                <div className="px-4 py-2 bg-blue-50/50 border-b border-blue-100 flex items-center justify-between animate-in slide-in-from-bottom-2 duration-200">
                    <div className="min-w-0 pr-4">
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-tight">
                            Replying to {replyingTo?.senderId === currentUser?.id ? "yourself" : participantName.split(' ')[0]}
                        </p>
                       
                        <p className="text-xs text-gray-600 truncate italic">&quot;{replyingTo?.body}&quot;</p>
                    </div>
                    <button onClick={cancelReply} className="p-1.5 hover:bg-blue-100 rounded-full transition-colors shrink-0">
                        <X size={14} className="text-blue-500" />
                    </button>
                </div>
            )}

            {/* Edit Preview */}
            {editingMessage && (
                <div className="px-4 py-2 bg-yellow-50/50 border-b border-yellow-100 flex items-center justify-between animate-in slide-in-from-bottom-2 duration-200">
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold text-yellow-600 uppercase tracking-tight">Editing your message</p>
               
                        <p className="text-xs text-gray-600 truncate italic">&quot;{editingMessage.body}&quot;</p>
                    </div>
                    <button onClick={cancelEdit} className="p-1.5 hover:bg-yellow-100 rounded-full transition-colors shrink-0">
                        <X size={14} className="text-yellow-500" />
                    </button>
                </div>
            )}

            <FilePreview files={selectedFiles} onRemove={removeFile} />

            <div className="p-3 relative bg-white">
                <div className="flex items-center gap-2">
                    <div className="flex-1 flex items-center gap-1.5 px-4 py-2.5 bg-gray-100 rounded-[24px] transition-all focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 shadow-inner">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="p-1 hover:bg-gray-200 rounded-full transition-colors group shrink-0"
                        >
                            <Paperclip size={20} className="text-gray-500 group-hover:text-blue-600" />
                        </button>
                        
                        <input
                            type="text"
                            placeholder="Type reaching message..."
                            value={messageText}
                            onChange={(e) => {
                                setMessageText(e.target.value);
                                if (e.target.value.trim().length > 0) {
                                    onTyping?.();
                                } else {
                                    onStopTyping?.();
                                }
                            }}
                            onKeyPress={handleKeyPress}
                            onBlur={onStopTyping}
                            className="flex-1 bg-transparent outline-none text-[15px] text-gray-900 placeholder-gray-400 py-1"
                        />
                        
                        <div className="relative shrink-0">
                            <button
                                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                className="p-1 hover:bg-gray-200 rounded-full transition-colors group"
                            >
                                <Smile size={20} className="text-gray-500 group-hover:text-yellow-500" />
                            </button>
                            
                            {showEmojiPicker && (
                                <div 
                                    ref={emojiPickerRef}
                                    className="absolute bottom-full right-[-50px] mb-3 z-[9999] shadow-2xl origin-bottom-right scale-95 sm:scale-100"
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
                        disabled={!messageText.trim() && selectedFiles?.length === 0}
                        className={`p-3 rounded-full shadow-lg transition-all transform active:scale-95 shrink-0 ${
                            (messageText.trim() || selectedFiles?.length > 0)
                                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200"
                                : "bg-gray-200 text-gray-400"
                        }`}
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
            
            <input
                type="file"
                multiple
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
            />
        </div>
    );
};

export default MobileChatInput;