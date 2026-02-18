"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import GlobalSearchResult from "../GlobalSearchResult";

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SearchModal = ({ isOpen, onClose }: SearchModalProps) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);

    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearch = useDebounce(searchQuery, 600);
    const [showSearchResults, setShowSearchResults] = useState(false);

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
        <>
            {/* Light Glassmorphic Backdrop */}
            <div 
                className="fixed inset-0 bg-slate-900/10 backdrop-blur-[2px] z-50 lg:hidden animate-fadeIn"
                onClick={onClose}
            />
            
            <div
                ref={modalRef}
                className="fixed top-0 left-0 right-0 h-screen bg-white/40 backdrop-blur-2xl z-60 lg:hidden animate-slideDown overflow-hidden flex flex-col"
            >
                {/* Search Header Container */}
                <div className="p-4 pt-16 flex flex-col gap-4">
                    <div className="relative flex items-center gap-3 px-4 py-3.5 bg-white/60 border border-white/40 rounded-2xl focus-within:border-white/60 focus-within:ring-8 focus-within:ring-black/5 transition-all shadow-xl">
                        <Search size={22} className="text-gray-500" />
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder="Search projects or tasks..."
                            className="flex-1 outline-none text-base font-semibold text-gray-900 placeholder-gray-400 bg-transparent"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setShowSearchResults(true);
                            }}
                            onFocus={() => setShowSearchResults(true)}
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        )}
                        <button
                            onClick={onClose}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-200/50 hover:bg-gray-300/50 transition-colors"
                            aria-label="Close search"
                        >
                            <X size={20} className="text-gray-500" />
                        </button>
                    </div>
                </div>

                {/* Results Area */}
                <div className="flex-1 overflow-hidden px-4 pb-4">
                    {showSearchResults && debouncedSearch && (
                        <div className="h-full bg-white/40 backdrop-blur-md border border-white/20 rounded-3xl overflow-hidden shadow-xl">
                            <GlobalSearchResult 
                                query={debouncedSearch} 
                                onClose={onClose} 
                                className="h-full border-none shadow-none rounded-none bg-transparent"
                            />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default SearchModal;
