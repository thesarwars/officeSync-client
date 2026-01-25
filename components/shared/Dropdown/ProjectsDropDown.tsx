/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { IoCheckmark, IoSearch } from "react-icons/io5";
import { Loader2 } from "lucide-react";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";
import useDebounce from "@/hooks/useDebounce";
import { getLibraryIcon } from "../Icons/libraryIcons";

interface Project {
    id: string;
    identifier: string;
    name: string;
    icon: string | null;
    shortSummary: string;
    statusId: string;
}

interface ProjectsDropDownProps {
    isOpen: boolean;
    onClose: () => void;
    selectedProject: string | null; // Project ID
    onSelectProject: (projectId: string | null) => void;
    buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

// Generate initials from project name
const getInitials = (name: string) => {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

interface DropdownPosition {
    top: string;
    left: string | number;
    transform: string;
}

const ProjectsDropDown: React.FC<ProjectsDropDownProps> = ({
    isOpen,
    onClose,
    selectedProject,
    onSelectProject,
    buttonRef,
}) => {
    const dropdownRef = useRef<HTMLDivElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [page, setPage] = useState(1);
    const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition | null>(null);

    // State adjustment during render to handle opening/closing transitions safely
    const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
    if (isOpen !== prevIsOpen) {
        setPrevIsOpen(isOpen);
        if (!isOpen) {
            setDropdownPosition(null);
            setSearchQuery("");
            setPage(1);
        }
    }

    // Debounce search query for better performance
    const debouncedSearchQuery = useDebounce(searchQuery, 600);

    // Fetch projects from API with pagination and search
    const { data: projectsResponse, isFetching, isLoading, error } = useGetAllProjectsQuery({
        page,
        limit: 20,
        search: debouncedSearchQuery
    }, { skip: !isOpen });
    
    const [accumulatedProjects, setAccumulatedProjects] = useState<Project[]>([]);
    const [lastProjectsResponse, setLastProjectsResponse] = useState<any>(null);
    const [prevDebouncedSearch, setPrevDebouncedSearch] = useState(debouncedSearchQuery);

    // Reset when search changes (render phase)
    if (prevDebouncedSearch !== debouncedSearchQuery) {
        setPrevDebouncedSearch(debouncedSearchQuery);
        setPage(1);
        setAccumulatedProjects([]);
        setLastProjectsResponse(null);
    }

    // Accumulate Projects during render
    if (projectsResponse && projectsResponse !== lastProjectsResponse) {
        setLastProjectsResponse(projectsResponse);
        const newItems = Array.isArray(projectsResponse) ? projectsResponse : (projectsResponse.data || []);
        
        if (page === 1) {
            setAccumulatedProjects(newItems);
        } else {
            setAccumulatedProjects(prev => {
                const existingIds = new Set(prev.map(p => p.id));
                const filteredNew = newItems.filter((p: any) => !existingIds.has(p.id));
                return [...prev, ...filteredNew];
            });
        }
    }

    const hasMore = useMemo(() => {
        if (!projectsResponse) return false;
        const pagination = projectsResponse.pagination || {};
        const total = pagination.totalItems || pagination.total || 0;
        return accumulatedProjects.length < total;
    }, [projectsResponse, accumulatedProjects.length]);

    // Focus search input when dropdown opens
    useEffect(() => {
        if (isOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isOpen]);

    // Handle scroll for infinite scroll
    const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        const container = e.currentTarget;
        const { scrollTop, scrollHeight, clientHeight } = container;
        
        // Load more when user scrolls near the bottom (20px threshold)
        if (scrollHeight - scrollTop - clientHeight < 20 && hasMore && !isFetching) {
            setPage(prev => prev + 1);
        }
    }, [hasMore, isFetching]);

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
    const handleSelect = useCallback((projectId: string) => {
        // Toggle: if already selected, deselect it
        if (selectedProject === projectId) {
            onSelectProject(null);
        } else {
            onSelectProject(projectId);
        }
        onClose();
        setSearchQuery("");
    }, [selectedProject, onSelectProject, onClose]);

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
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Projects List */}
            <div 
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="py-2 overflow-y-auto flex-1 h-full"
            >
                {(isLoading || (isFetching && accumulatedProjects.length === 0)) && page === 1 ? (
                    <div className="flex items-center justify-center p-8">
                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                    </div>
                ) : error ? (
                    <div className="px-4 py-8 text-xs text-red-500 text-center">
                        Failed to load projects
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
                                    {/* Project Icon/Initials */}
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
                        <div className="py-2 border-t border-gray-50 mt-1">
                            {isFetching ? (
                                <div className="flex items-center justify-center py-2">
                                    <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                                </div>
                            ) : !hasMore ? (
                                <div className="text-center text-[10px] text-gray-400 py-1 uppercase tracking-wider font-medium">
                                    No more projects
                                </div>
                            ) : null}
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