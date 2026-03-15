"use client";
import React, { useRef, useEffect, useLayoutEffect, useCallback, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { IoCheckmark } from "react-icons/io5";
import { Loader2 } from "lucide-react";
import { useGetTaskLabelsQuery, useGetProjectLabelsQuery } from "@/lib/api/settingsApi";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";

interface Label {
    id: string;
    name: string;
    icon: string | null;
    color: string;
}

interface LabelDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    selectedLabels: string[]; // Array of Label IDs
    onSelectLabels: (labelIds: string[]) => void;
    buttonRef?: React.RefObject<HTMLButtonElement | null>;
    isPending?: boolean; // Loading state during API call
    type?: "task" | "project";
}

// Convert hex color to rgba with reduced opacity
const hexToRgba = (hex: string, opacity: number = 0.15) => {
    if (!hex) return `rgba(0, 0, 0, ${opacity})`;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

interface DropdownPosition {
    top: string;
    left: string | number;
    transform: string;
}

const LabelDropdown = ({
    isOpen,
    onClose,
    selectedLabels = [],
    onSelectLabels,
    buttonRef,
    isPending = false,
    type = "task",
}: LabelDropdownProps) => {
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

    // Fetch labels from API based on type
    const taskLabelsQuery = useGetTaskLabelsQuery(undefined, { skip: !isOpen || type !== "task" });
    const projectLabelsQuery = useGetProjectLabelsQuery(undefined, { skip: !isOpen || type !== "project" });
    
    const labelsData = type === "task" ? taskLabelsQuery.data : projectLabelsQuery.data;
    const isLoading = type === "task" ? taskLabelsQuery.isLoading : projectLabelsQuery.isLoading;
    const error = type === "task" ? taskLabelsQuery.error : projectLabelsQuery.error;
    
    const labels = labelsData?.data || [];
    // console.log("labelsData from label dropdown", labelsData);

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
    const handleSelect = useCallback((labelId: string) => {
        const newSelectedLabels = [...selectedLabels];
        const index = newSelectedLabels.indexOf(labelId);
        
        if (index > -1) {
            // Deselect
            newSelectedLabels.splice(index, 1);
        } else {
            // Select
            newSelectedLabels.push(labelId);
        }
        
        onSelectLabels(newSelectedLabels);
    }, [selectedLabels, onSelectLabels]);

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
                        Failed to load labels
                    </div>
                ) : labels?.length > 0 ? (
                    labels?.map((label: Label) => {
                        const isSelected = selectedLabels.includes(label?.id);
                        
                        return (
                            <button
                                key={label?.id}
                                type="button"
                                onClick={() => handleSelect(label?.id)}
                                disabled={isPending}
                                className={`w-full px-4 py-2.5 flex items-center justify-between transition-colors ${
                                    isPending ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'hover:bg-gray-50'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    {/* Icon with colored background */}
                                        <div 
                                            className="w-6 h-6 rounded flex items-center justify-center"
                                            style={{ backgroundColor: hexToRgba(label?.color, 0.15) }}
                                        >
                                            {(() => {
                                                const Icon = label?.icon ? getLibraryIcon(label?.icon) : null;
                                                return Icon ? (
                                                    React.createElement(Icon, { 
                                                        className: "w-4 h-4",
                                                        style: { color: label?.color }
                                                    })
                                                ) : (
                                                    <div className="w-3 h-3 rounded-sm border border-gray-200" style={{ backgroundColor: label?.color }} />
                                                );
                                            })()}
                                        </div>
                                    <span className="text-sm text-gray-900">{label?.name}</span>
                                </div>
                                {isSelected && (
                                    <IoCheckmark className="w-4 h-4 text-blue-600 shrink-0" />
                                )}
                            </button>
                        );
                    })
                ) : (
                    <div className="px-4 py-3 text-xs text-gray-500 text-center italic">
                        No labels found
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};

export default LabelDropdown;