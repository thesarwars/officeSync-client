"use client";
import React, { useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { teamOptions } from "@/components/shared/Teams/constants";
import { IoCheckmark } from "react-icons/io5";

interface TeamDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    selectedTeam: string;
    onSelectTeam: (team: string) => void;
    buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

const TeamDropdown: React.FC<TeamDropdownProps> = ({
    isOpen,
    onClose,
    selectedTeam,
    onSelectTeam,
    buttonRef,
}) => {
    const dropdownRef = useRef<HTMLDivElement>(null);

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

    const handleSelect = (teamValue: string) => {
        // Toggle: if already selected, deselect it
        if (selectedTeam === teamValue) {
            onSelectTeam("");
        } else {
            onSelectTeam(teamValue);
        }
        onClose();
    };

    // Get button position and calculate dropdown placement
    const buttonRect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = 240; // max-h-60 = 240px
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
            className="bg-white rounded-lg shadow-xl border border-gray-200 w-[240px] sm:w-56 max-h-60 overflow-y-auto"
        >
            <div className="py-2">
                {teamOptions.map((team) => (
                    <button
                        key={team.value}
                        type="button"
                        onClick={() => handleSelect(team.value)}
                        className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            {team.icon && (
                                <Image
                                    src={team.icon}
                                    alt={team.label}
                                    width={20}
                                    height={20}
                                    className="rounded"
                                />
                            )}
                            <span className="text-sm text-gray-900">{team.label}</span>
                        </div>
                        {selectedTeam === team.value && (
                            <IoCheckmark className="w-4 h-4 text-blue-600" />
                        )}
                    </button>
                ))}
            </div>
        </div>,
        document.body
    );
};

export default TeamDropdown;
