"use client";
import React, { useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { initialProjectStatuses } from "@/components/shared/Teams/constants";
import { IoCheckmark } from "react-icons/io5";

interface ProjectStatusDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    selectedStatus: string;
    onSelectStatus: (status: string) => void;
    buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

const ProjectStatusDropdown: React.FC<ProjectStatusDropdownProps> = ({
    isOpen,
    onClose,
    selectedStatus,
    onSelectStatus,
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

    const handleSelect = (statusName: string) => {
        // Toggle: if already selected, deselect it
        if (selectedStatus === statusName) {
            onSelectStatus("");
        } else {
            onSelectStatus(statusName);
        }
        onClose();
    };

    // Get button position and calculate dropdown placement
    const buttonRect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = 240; // max-h-60 = 240px
    const dropdownWidth = 224; // w-56 = 14rem = 224px
    const spaceBelow = window.innerHeight - buttonRect.bottom;
    const spaceAbove = buttonRect.top;
    const viewportWidth = window.innerWidth;

    // Open above if not enough space below
    const shouldOpenAbove = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

    // Determine horizontal positioning
    let leftPosition: string | number;
    let transformValue: string;

    // On small screens, center with fixed width
    if (viewportWidth < 640) {
        leftPosition = '50%';
        transformValue = shouldOpenAbove ? 'translate(-50%, -100%)' : 'translateX(-50%)';
    } else {
        leftPosition = `${buttonRect.left}px`;
        transformValue = shouldOpenAbove ? 'translateY(-100%)' : 'none';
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
                {initialProjectStatuses.map((status) => (
                    <button
                        key={status.id}
                        type="button"
                        onClick={() => handleSelect(status.name)}
                        className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${status.color}`} />
                            <span className="text-sm text-gray-900">{status.name}</span>
                        </div>
                        {selectedStatus === status.name && (
                            <IoCheckmark className="w-4 h-4 text-blue-600" />
                        )}
                    </button>
                ))}
            </div>
        </div>,
        document.body
    );
};

export default ProjectStatusDropdown;
