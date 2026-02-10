/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { IoCheckmark, IoSearch } from "react-icons/io5";
import { Loader2 } from "lucide-react";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { getLibraryIcon } from "../Icons/libraryIcons";

interface Project {
    id: string;
    identifier: string;
    name: string;
    icon: string | null;
    shortSummary: string;
    statusId: string;
}

const getInitials = (name: string) => {
    return name?.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2) || "";
};

interface DropdownPosition {
    top: string;
    left: string | number;
    transform: string;
}

interface ProjectsDropDownProps {
    isOpen: boolean;
    onClose: () => void;
    selectedProject: string | null; // Project ID
    onSelectProject: (projectId: string | null) => void;
    buttonRef?: React.RefObject<HTMLButtonElement | null>;
    // New functional props
    projects: {
        items: any[];
        hasMore: boolean;
        isFetching: boolean;
        handleSearch: (query: string) => void;
        handleLoadMore: () => void;
        searchQuery: string;
    };
}

const ProjectsDropDown: React.FC<ProjectsDropDownProps> = ({
    isOpen,
    onClose,
    selectedProject,
    onSelectProject,
    buttonRef,
    projects
}) => {
    const dropdownRef = useRef<HTMLDivElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition | null>(null);

    const {
        items: accumulatedProjects,
        hasMore,
        isFetching,
        handleSearch,
        handleLoadMore,
        searchQuery
    } = projects;

    // Use shared infinite scroll hook
    const { observerRef } = useInfiniteScroll({
        onLoadMore: handleLoadMore,
        hasMore: hasMore,
        isLoading: isFetching,
    });

    // State adjustment during render to handle opening/closing transitions safely
    // const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
    // if (isOpen !== prevIsOpen) {
    //     setPrevIsOpen(isOpen);
    //     if (!isOpen) {
    //         setDropdownPosition(null);
    //         handleSearch(""); // Reset search on close
    //     }
    // }

     useEffect(() => {
        if (!isOpen) {
            
            queueMicrotask(() => {
                setDropdownPosition(null);
                handleSearch(""); 
            });
        }
    }, [isOpen, handleSearch]);

    // Focus search input when dropdown opens
    useEffect(() => {
        if (isOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isOpen]);

    // Calculate dropdown position - using useCallback for reuse in resize handler
    const updatePosition = useCallback(() => {
        if (isOpen && buttonRef?.current) {
            const buttonRect = buttonRef.current.getBoundingClientRect();
            const dropdownHeight = 360; // Approximate height with search bar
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

    // const handleSelect = useCallback((projectId: string) => {
    //     if (selectedProject === projectId) {
    //         onSelectProject(null);
    //     } else {
    //         onSelectProject(projectId);
    //     }
    //     onClose();
    //     handleSearch("");
    // }, [selectedProject, onSelectProject, onClose, handleSearch]);

      const handleSelect = useCallback((projectId: string) => {
        onSelectProject(selectedProject === projectId ? null : projectId);
        onClose();
      
        queueMicrotask(() => {
            handleSearch("");
        });
    }, [selectedProject, onSelectProject, onClose, handleSearch]);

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
            className="bg-white rounded-lg shadow-xl border border-gray-200 xl:w-[280px] lg:w-[220px] md:w-[240px] w-64 flex flex-col max-h-[360px]"
        >
            {/* Search Bar */}
            <div className="p-3 border-b border-gray-200 shrink-0">
                <div className="relative">
                    <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search projects..."
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Projects List */}
            <div 
                ref={scrollContainerRef}
                className="py-2 overflow-y-auto flex-1 h-full scrollbar-thin"
            >
                {((isFetching || searchQuery) && accumulatedProjects.length === 0) ? (
                    <div className="flex items-center justify-center p-8">
                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                    </div>
                ) : accumulatedProjects?.length > 0 ? (
                    <>
                        {accumulatedProjects?.map((project: Project) => (
                            <button
                                key={project?.id}
                                type="button"
                                onClick={() => handleSelect(project?.id)}
                                className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center text-blue-600">
                                        {(() => {
                                            const icon = project?.icon;
                                            if (!icon) return <span className="text-xs font-semibold">{project?.identifier || getInitials(project?.name)}</span>;
                                            const FoundIcon = getLibraryIcon(icon);
                                            if (!FoundIcon) return <span className="text-xs font-semibold">{project?.identifier || getInitials(project?.name)}</span>;
                                            return React.createElement(FoundIcon, { className: "w-5 h-5" });
                                        })()}
                                    </div>
                                    <span className="text-sm text-gray-900">{project?.name}</span>
                                </div>
                                {selectedProject === project?.id && (
                                    <IoCheckmark className="w-4 h-4 text-blue-600" />
                                )}
                            </button>
                        ))}
                        
                        {/* Pagination Loaders/Status */}
                        <div className="py-2 px-4 mt-1 border-t border-gray-50">
                            {hasMore && observerRef && (
                                <div ref={observerRef} key={isFetching ? 'loading' : 'idle'} className="h-1" />
                            )}
                            
                            {isFetching && (
                                <div className="flex items-center justify-center py-2">
                                    <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                                </div>
                            ) }
                            
                            {!hasMore && accumulatedProjects.length > 0 && (
                                <div className="text-center text-[10px] text-gray-400 font-medium py-1 uppercase tracking-wider">
                                    No more projects
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="px-4 py-8 text-center text-sm text-gray-500">
                        {searchQuery ? 'No projects found' : 'No projects available'}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};

export default ProjectsDropDown;