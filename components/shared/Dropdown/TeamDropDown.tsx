"use client";
import React, { useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { IoCheckmark } from "react-icons/io5";
import { ImSpinner2 } from "react-icons/im";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";

interface TeamDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    selectedTeam: string;
    onSelectTeam: (team: string) => void;
    buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

interface Team {
    id: string;
    name: string;
    icon?: string;
}

const TeamDropDown: React.FC<TeamDropdownProps> = ({
    isOpen,
    onClose,
    selectedTeam,
    onSelectTeam,
    buttonRef,
}) => {
    const dropdownRef = useRef<HTMLDivElement>(null);
    const { data: teamsData, isLoading: isTeamsLoading } = useGetTeamsQuery({});
    
    // Calculate position when measuring
    useLayoutEffect(() => {
        if (isOpen && buttonRef?.current && dropdownRef.current) {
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

            // Apply styles directly to the DOM element to avoid state updates and re-renders
            Object.assign(dropdownRef.current.style, {
                position: "fixed",
                top: shouldOpenAbove ? `${buttonRect.top - 8}px` : `${buttonRect.bottom + 8}px`,
                left: leftPosition,
                transform: transformValue,
                zIndex: "9999",
            });
        }
    }, [isOpen, buttonRef]);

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

    if (!isOpen) return null;

    const handleSelect = (teamValue: string) => {
        // Toggle: if already selected, deselect it
        if (selectedTeam === teamValue) {
            onSelectTeam("");
        } else {
            onSelectTeam(teamValue);
        }
        onClose();
    };

    const TeamIcon = ({ name, className }: { name?: string; className?: string }) => {
        if (!name) return null;
        const Icon = getTeamIcon(name);
        return Icon ? React.createElement(Icon, { className }) : null;
    };

    return createPortal(
        <div
            ref={dropdownRef}
            className="bg-white rounded-lg shadow-xl border border-gray-200 xl:w-[240px] lg:w-[200px] md:w-[240px] w-56 max-h-60 overflow-y-auto"
        >
            <div className="py-2">
                {isTeamsLoading ? (
                    <div className="flex items-center justify-center py-4 text-gray-500">
                        <ImSpinner2 className="w-5 h-5 animate-spin" />
                    </div>
                ) : (
                    teamsData?.data?.map((team: Team) => (
                        <button
                            key={team?.id}
                            type="button"
                            onClick={() => handleSelect(team?.id)}
                            className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <TeamIcon name={team?.icon} className="w-5 h-5 text-gray-500" />
                                <span className="text-sm text-gray-900">{team?.name}</span>
                            </div>
                            {selectedTeam === team?.id && (
                                <IoCheckmark className="w-4 h-4 text-blue-600" />
                            )}
                        </button>
                    ))
                )}
                {!isTeamsLoading && (!teamsData?.data || teamsData?.data?.length === 0) && (
                    <div className="px-4 py-2.5 text-sm text-gray-500 text-center">
                        No teams found
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};

export default TeamDropDown;