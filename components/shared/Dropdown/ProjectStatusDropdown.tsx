"use client";
import React, { useRef, useEffect, useState, useLayoutEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { IoCheckmark } from "react-icons/io5";
import { Loader2 } from "lucide-react";
import { useGetProjectStatusesQuery } from "@/lib/api/settingsApi";

interface Status {
    id: string;
    name: string;
    color: string;
    order: number;
}

interface ProjectStatusDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    selectedStatus: string; // Status ID
    onSelectStatus: (statusId: string) => void;
    buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

interface DropdownPosition {
    top: string;
    left: string | number;
    transform: string;
}

const ProjectStatusDropdown = ({
    isOpen,
    onClose,
    selectedStatus,
    onSelectStatus,
    buttonRef,
}: ProjectStatusDropdownProps) => {
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition | null>(null);

    // State adjustment during render to handle opening/closing transitions safely
    const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
    if (isOpen !== prevIsOpen) {
        setPrevIsOpen(isOpen);
        if (!isOpen) {
            setDropdownPosition(null);
        }
    }

    // Fetch project statuses from API
    const { data: statusesData, isLoading, error } = useGetProjectStatusesQuery(undefined, { skip: !isOpen });
    const statuses = statusesData?.data || [];
    // console.log("statusesData from project status dropdown", statusesData);
    // Calculate dropdown position - using useCallback for reuse in resize handler
    const updatePosition = useCallback(() => {
        if (isOpen && buttonRef?.current) {
            const buttonRect = buttonRef.current.getBoundingClientRect();
            const dropdownHeight = 240; // max-h-60 = 240px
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

            setDropdownPosition({
                top: shouldOpenAbove ? `${buttonRect.top - 8}px` : `${buttonRect.bottom + 8}px`,
                left: leftPosition,
                transform: transformValue,
            });
        }
    }, [isOpen, buttonRef]);

    // Initial positioning on mount/toggle
    useLayoutEffect(() => {
        if (isOpen) {
            // Use rAF to ensure smooth positioning after Portal mount
            const animationFrame = requestAnimationFrame(updatePosition);
            return () => cancelAnimationFrame(animationFrame);
        }
    }, [isOpen, updatePosition]);

    // Handle window resize to keep position in sync
    useEffect(() => {
        if (isOpen) {
            window.addEventListener('resize', updatePosition);
            return () => window.removeEventListener('resize', updatePosition);
        }
    }, [isOpen, updatePosition]);

    // Memoize click outside handler to prevent recreating on every render
    const handleClickOutside = useCallback((event: MouseEvent) => {
        if (
            dropdownRef.current &&
            !dropdownRef.current.contains(event.target as Node) &&
            buttonRef?.current &&
            !buttonRef.current.contains(event.target as Node)
        ) {
            onClose();
        }
    }, [onClose, buttonRef]);

    useEffect(() => {
        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            return () => document.removeEventListener("mousedown", handleClickOutside);
        }
    }, [isOpen, handleClickOutside]);

    // Memoize handleSelect to prevent recreating on every render
    const handleSelect = useCallback((statusId: string) => {
        // Toggle: if already selected, deselect it
        if (selectedStatus === statusId) {
            onSelectStatus("");
        } else {
            onSelectStatus(statusId);
        }
        onClose();
    }, [selectedStatus, onSelectStatus, onClose]);

    // Memoize dropdown style to prevent recreating object on every render
    const dropdownStyle: React.CSSProperties = useMemo(() => {
        if (!dropdownPosition) return {};
        
        return {
            position: "fixed",
            top: dropdownPosition.top,
            left: dropdownPosition.left,
            transform: dropdownPosition.transform,
            zIndex: 9999,
        };
    }, [dropdownPosition]);

    if (!isOpen || !dropdownPosition) return null;

    return createPortal(
        <div
            ref={dropdownRef}
            style={dropdownStyle}
            className="bg-white rounded-lg shadow-xl border border-gray-200 xl:w-[240px] lg:w-[200px] md:w-[240px] w-56 max-h-60 overflow-y-auto"
        >
            <div className="py-2">
                {isLoading ? (
                    <div className="flex items-center justify-center p-4">
                        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    </div>
                ) : error ? (
                    <div className="px-4 py-3 text-xs text-red-500 text-center">
                        Failed to load statuses
                    </div>
                ) : statuses?.length > 0 ? (
                    statuses?.map((status: Status) => (
                        <button
                            key={status?.id}
                            type="button"
                            onClick={() => handleSelect(status?.id)}
                            className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div 
                                    className="w-3 h-3 rounded-full" 
                                    style={{ backgroundColor: status?.color }} 
                                />
                                <span className="text-sm text-gray-900">{status?.name}</span>
                            </div>
                            {selectedStatus === status?.id && (
                                <IoCheckmark className="w-4 h-4 text-blue-600" />
                            )}
                        </button>
                    ))
                ) : (
                    <div className="px-4 py-3 text-xs text-gray-500 text-center italic">
                        No statuses found
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};

export default ProjectStatusDropdown;