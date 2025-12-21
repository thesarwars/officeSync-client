"use client";
import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { memberOptions } from "@/components/shared/Teams/constants";
import { IoCheckmark, IoSearch } from "react-icons/io5";
import Image from "next/image";

interface MembersDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    selectedMembers: number[];
    onSelectMembers: (memberIds: number[]) => void;
    buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

const MembersDropdown: React.FC<MembersDropdownProps> = ({
    isOpen,
    onClose,
    selectedMembers,
    onSelectMembers,
    buttonRef,
}) => {
    const dropdownRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (isOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node) &&
                buttonRef?.current &&
                !buttonRef.current.contains(event.target as Node)
            ) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen, onClose, buttonRef]);

    if (!isOpen || !buttonRef?.current) return null;

    const handleToggleMember = (memberId: number) => {
        const isSelected = selectedMembers.includes(memberId);
        const updatedMembers = isSelected
            ? selectedMembers.filter((id) => id !== memberId)
            : [...selectedMembers, memberId];
        onSelectMembers(updatedMembers);
    };

    const filteredMembers = memberOptions.filter((member) =>
        member.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Get button position and calculate dropdown placement
    const buttonRect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = 320; // Approximate height with search bar
    const viewportWidth = window.innerWidth;
    const spaceBelow = window.innerHeight - buttonRect.bottom;
    const spaceAbove = buttonRect.top;

    // Open above if not enough space below
    const shouldOpenAbove = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

    // Determine horizontal positioning
    let leftPosition: string | number = `${buttonRect.left}px`;
    let transformValue: string = shouldOpenAbove ? "translateY(-100%)" : "none";

    // On small screens, center with fixed width
    if (viewportWidth < 640) {
        leftPosition = '50%';
        transformValue = shouldOpenAbove ? 'translate(-50%, -100%)' : 'translateX(-50%)';
    }

    const dropdownStyle: React.CSSProperties = {
        position: "fixed",
        top: shouldOpenAbove ? `${buttonRect.top - 8}px` : `${buttonRect.bottom + 8}px`,
        left: leftPosition,
        transform: transformValue,
        zIndex: 9999,
    };

    return createPortal(
        <div
            ref={dropdownRef}
            style={dropdownStyle}
            className="bg-white rounded-lg shadow-xl border border-gray-200 w-[280px] sm:w-64"
        >
            <div className="p-3 border-b border-gray-200">
                <div className="relative">
                    <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search members..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            <div className="py-2 max-h-60 overflow-y-auto">
                {filteredMembers.length > 0 ? (
                    filteredMembers.map((member) => {
                        const isSelected = selectedMembers.includes(member.id);
                        return (
                            <button
                                key={member.id}
                                type="button"
                                onClick={() => handleToggleMember(member.id)}
                                className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <Image
                                        src={member.avatar}
                                        alt={member.name}
                                        width={32}
                                        height={32}
                                        className="rounded-full"
                                    />
                                    <span className="text-sm text-gray-900">{member.name}</span>
                                </div>
                                {isSelected && (
                                    <IoCheckmark className="w-4 h-4 text-blue-600" />
                                )}
                            </button>
                        );
                    })
                ) : (
                    <div className="px-4 py-6 text-center text-sm text-gray-500">
                        No members found
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};

export default MembersDropdown;
