"use client";

import React, { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SearchModal = ({ isOpen, onClose }: SearchModalProps) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        const handleEscapeKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            document.addEventListener("keydown", handleEscapeKey);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscapeKey);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            ref={modalRef}
            className="fixed top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-lg z-30 lg:hidden animate-slideDown"
        >
            <div className="p-4">
                <div className="relative flex items-center gap-2 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                    <Search size={20} className="text-gray-500" />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Search here...."
                        className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-500 bg-transparent"
                    />
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
                        aria-label="Close search"
                    >
                        <X size={18} className="text-gray-600" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SearchModal;
