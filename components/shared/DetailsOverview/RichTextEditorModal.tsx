"use client";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { EditorContent } from "@tiptap/react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import ReuseableTipTapEditorToolbar from "@/components/shared/ReuseableTipTapEditorToolbar";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

import { isHtmlEmpty } from "@/lib/utils/htmlUtils";

interface RichTextEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (content: string) => void | Promise<unknown>;
    initialContent: string;
    title?: string;
    placeholder?: string;
}

const RichTextEditorModal: React.FC<RichTextEditorModalProps> = ({
    isOpen,
    onClose,
    onSave,
    initialContent,
    title = "Edit Content",
    placeholder = "Add content here...",
}) => {
    const [content, setContent] = useState(initialContent);
    const [isSaving, setIsSaving] = useState(false);

    const editor = useTipTapEditor({
        initialContent: initialContent,
        onUpdate: (content) => {
            setContent(content);
        },
        minHeight: "200px",
        maxHeight: "300px",
        placeholder: placeholder,
    });

    // Update editor content when initialContent changes
    useEffect(() => {
        if (editor && initialContent !== editor.getHTML()) {
            editor.commands.setContent(initialContent);
        }
    }, [initialContent, editor]);

    const handleSave = async () => {
        const cleanedContent = isHtmlEmpty(content) ? "" : content;
        const result = onSave(cleanedContent);
        
        if (result instanceof Promise) {
            setIsSaving(true);
            try {
                await result;
                onClose();
            } finally {
                setIsSaving(false);
            }
        } else {
            onClose();
        }
    };

    const handleCancel = () => {
        if (editor) {
            editor.commands.setContent(initialContent);
        }
        setContent(initialContent);
        onClose();
    };

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Glassmorphism Background */}
            <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                onClick={handleCancel}
            />

            {/* Modal */}
            <div className="relative w-full max-w-4xl mx-4 p-4 sm:p-6 rounded-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {title}
                    </h2>
                    <button
                        onClick={handleCancel}
                        className="p-1 hover:bg-gray-100 rounded-full"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Editor Section */}
                <div className="py-6">
                    {editor ? (
                        <div className="w-full rounded-lg border border-gray-200 flex flex-col">
                            {/* Toolbar */}
                            <ReuseableTipTapEditorToolbar editor={editor} />

                            {/* Editor Body */}
                            <div className="min-h-[200px] max-h-[300px] overflow-y-auto">
                                <EditorContent editor={editor} />
                            </div>

                            {/* Separator */}
                            <hr className="border-gray-200 w-full" />

                            {/* Bottom Section with Save and Cancel */}
                            <div className="w-full p-3.5 flex items-center justify-end gap-2">
                                <button
                                    onClick={handleCancel}
                                    className="px-4 py-2 text-gray-600 border border-gray-300 bg-gray-50 rounded-lg hover:bg-gray-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 flex items-center justify-center min-w-[80px]"
                                >
                                    {isSaving ? (
                                        <LoadingSpinner 
                                            className="h-5 w-5" 
                                            iconClassName="w-4 h-4 text-white" 
                                        />
                                    ) : (
                                        "Save"
                                    )}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full p-3.5 rounded-lg border border-gray-200 h-[400px]">
                            <div className="animate-pulse bg-gray-200 h-full rounded"></div>
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
};

export default RichTextEditorModal;
