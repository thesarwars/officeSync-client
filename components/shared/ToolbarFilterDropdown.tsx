import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import FilterSVGComponent from "@/public/assets/dashboard-svg/Filter";
import { Project } from "@/types/projects/Projects";
import { IoCheckmark, IoSearch } from "react-icons/io5";
import { FiTarget, FiFlag, FiLayers } from "react-icons/fi";
import { Loader2 } from "lucide-react";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useGetLibraryIcon } from "@/hooks/useIcon";
import MenuItem from "./ToolbarFilterDropdown/MenuItem";
import SubMenu from "./ToolbarFilterDropdown/SubMenu";
import ProjectItemNested from "./ToolbarFilterDropdown/ProjectItemNested";

export interface StatusOption {
  id: string | number;
  name: string;
  color?: string;
}

interface ToolbarFilterDropdownProps {
  currentStatus: string;
  onStatusChange: (status: string) => void;
  currentPriority: string;
  onPriorityChange: (priority: string) => void;
  statuses: StatusOption[];
  label?: string;
  className?: string;
  isTask?: boolean;
  currentProject?: string;
  onProjectChange?: (projectId: string) => void;
  isDeleted?: boolean;
  onDeletedChange?: (deleted: boolean) => void;
  showArchiveOption?: boolean;
  projects?: {
    items: Project[];
    hasMore: boolean;
    isFetching: boolean;
    handleSearch: (query: string) => void;
    handleLoadMore: () => void;
    searchQuery: string;
    selectedProject?: Project;
  };
}

interface DropdownPosition {
  top: string;
  left: string | number;
  shouldOpenAbove: boolean;
}

const DEFAULT_PROJECTS_METADATA = { 
  items: [], 
  hasMore: false, 
  isFetching: false, 
  handleSearch: () => {}, 
  handleLoadMore: () => {}, 
  searchQuery: "" 
};

const ToolbarFilterDropdown = ({
  currentStatus,
  onStatusChange,
  currentPriority,
  onPriorityChange,
  statuses,
  label = "Filter",
  className = "",
  isTask = false,
  currentProject = "All",
  onProjectChange,
  isDeleted = false,
  onDeletedChange,
  showArchiveOption = false,
  projects = DEFAULT_PROJECTS_METADATA,
}: ToolbarFilterDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSubMenu, setActiveSubMenu] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition | null>(null);
  
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { items: projectItems, hasMore, isFetching, handleSearch, handleLoadMore, searchQuery, selectedProject } = projects;

  const { observerRef } = useInfiniteScroll({
    onLoadMore: handleLoadMore,
    hasMore: hasMore,
    isLoading: isFetching,
  });

  // Focus search input when projects sub-menu opens
  useEffect(() => {
    if (activeSubMenu === "projects" && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [activeSubMenu]);

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
    setActiveSubMenu(null);
    setDropdownPosition(null);
    handleSearch("");
  }, [handleSearch]);

  const updatePosition = useCallback(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const DROPDOWN_WIDTH = 240; // Increased width to prevent wrapping 
      const DROPDOWN_HEIGHT = 200; // Approximate height for the menu items
      
      const spaceBelow = window.innerHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;
      
      // Open above if not enough space below
      const shouldOpenAbove = spaceBelow < DROPDOWN_HEIGHT && spaceAbove > spaceBelow;
      
      let leftPosition: string | number;
      // Check if there is enough space on the right
      if (buttonRect.left + DROPDOWN_WIDTH > window.innerWidth - 16) {
         // Not enough space, align the right edge of the dropdown with the right edge of the button
         leftPosition = `${buttonRect.right - DROPDOWN_WIDTH}px`;
      } else {
         // Enough space, align to the left of the button
         leftPosition = `${buttonRect.left}px`;
      }

      setDropdownPosition({
        top: shouldOpenAbove ? `${buttonRect.top - 8}px` : `${buttonRect.bottom + 8}px`,
        left: leftPosition,
        shouldOpenAbove,
      });
    }
  }, [isOpen]);

  useLayoutEffect(() => {
    if (isOpen) {
      const animationFrame = requestAnimationFrame(updatePosition);
      return () => cancelAnimationFrame(animationFrame);
    }
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (isOpen) {
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [isOpen, updatePosition]);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node) &&
      buttonRef.current &&
      !buttonRef.current.contains(event.target as Node)
    ) {
      closeDropdown();
    }
  }, [closeDropdown]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen, handleClickOutside]);

  const handleStatusSelect = useCallback((status: string) => {
    onStatusChange(status);
  }, [onStatusChange]);

  const handlePrioritySelect = useCallback((priority: string) => {
    onPriorityChange(priority);
  }, [onPriorityChange]);

  const handleProjectSelect = useCallback((projectId: string) => {
    onProjectChange?.(projectId);
  }, [onProjectChange]);

  const handleDeletedSelect = useCallback((deleted: boolean) => {
    onDeletedChange?.(deleted);
  }, [onDeletedChange]);

  const dropdownStyle: React.CSSProperties = useMemo(() => {
    if (!dropdownPosition) return {};
    return {
      position: "fixed",
      top: dropdownPosition.top,
      left: dropdownPosition.left,
      width: "240px",
      transform: dropdownPosition.shouldOpenAbove ? "translateY(-100%)" : "none",
      zIndex: 9999,
    };
  }, [dropdownPosition]);

  const priorities = ["Low", "Medium", "High"];

  const selectedProjectObj = useMemo(() => 
    selectedProject || projectItems?.find(p => p.id === currentProject),
    [selectedProject, projectItems, currentProject]
  );

  const SelectedProjectIcon = useGetLibraryIcon(selectedProjectObj?.icon);

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors ${className}`}
        title={label}
      >
        <FilterSVGComponent color="#71717A" />
        <span className="text-sm font-medium text-gray-700 truncate max-w-[120px]">
          {label}
        </span>
      </button>

      {isOpen && dropdownPosition &&
        createPortal(
          <div
            ref={dropdownRef}
            style={dropdownStyle}
            onMouseLeave={() => {
              closeTimeoutRef.current = setTimeout(() => setActiveSubMenu(null), 300);
            }}
            onMouseEnter={() => {
              if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
            }}
            className="bg-white rounded-lg shadow-xl border border-gray-200 py-1.5 animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5"
          >
            <div className="flex flex-col">
              {/* Archive Section */}
              {showArchiveOption && (
                <>
                  <MenuItem
                    label="View Mode"
                    icon={<FiTarget className="w-4 h-4 text-gray-500" />}
                    isActive={activeSubMenu === "archive"}
                    rightContent={
                      <span className="text-[10px] font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded ml-auto">
                        {isDeleted ? (isTask ? "Archived Tasks" : "Archived Projects") : (isTask ? "All Tasks" : "All Projects")}
                      </span>
                    }
                    onMouseEnter={() => setActiveSubMenu("archive")}
                    onClick={() => setActiveSubMenu(activeSubMenu === "archive" ? null : "archive")}
                  >
                    {activeSubMenu === "archive" && (
                      <SubMenu>
                        <button
                          onClick={() => { handleDeletedSelect(false); closeDropdown(); }}
                          className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between ${!isDeleted ? "text-blue-600 font-medium bg-blue-50/50" : "text-gray-700"}`}
                        >
                          {isTask ? "All Tasks" : "All Projects"}
                          {!isDeleted && <IoCheckmark className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => { handleDeletedSelect(true); closeDropdown(); }}
                          className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between ${isDeleted ? "text-blue-600 font-medium bg-blue-50/50" : "text-gray-700"}`}
                        >
                          {isTask ? "Archived Tasks" : "Archived Projects"}
                          {isDeleted && <IoCheckmark className="w-4 h-4" />}
                        </button>
                      </SubMenu>
                    )}
                  </MenuItem>
                  <div className="h-px bg-gray-100 my-1" />
                </>
              )}

              {/* Status Section */}
              <MenuItem
                label="Status type"
                icon={<FiTarget className="w-4 h-4" />}
                isActive={activeSubMenu === "status"}
                rightContent={
                  currentStatus !== "All" && (
                    <div 
                      className="w-2.5 h-2.5 rounded-full shrink-0 mr-1" 
                      style={{ backgroundColor: statuses?.find(s => s.name === currentStatus)?.color || "#cbd5e1" }}
                    />
                  )
                }
                onMouseEnter={() => setActiveSubMenu("status")}
                onClick={() => setActiveSubMenu(activeSubMenu === "status" ? null : "status")}
              >
                {activeSubMenu === "status" && (
                  <SubMenu>
                    <button
                      onClick={() => { handleStatusSelect("All"); closeDropdown(); }}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between ${currentStatus === "All" ? "text-blue-600 font-medium bg-blue-50/50" : "text-gray-700"}`}
                    >
                      All Status
                      {currentStatus === "All" && <IoCheckmark className="w-4 h-4" />}
                    </button>
                    <div className="h-px bg-gray-100 my-1" />
                    {statuses?.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => { handleStatusSelect(s.name); closeDropdown(); }}
                        className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 ${currentStatus === s.name ? "text-blue-600 font-medium bg-blue-50/50" : "text-gray-700"}`}
                      >
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                        <span className="truncate flex-1">{s.name}</span>
                        {currentStatus === s.name && <IoCheckmark className="w-4 h-4" />}
                      </button>
                    ))}
                  </SubMenu>
                )}
              </MenuItem>

              {/* Priority Section */}
              <MenuItem
                label="Priority"
                icon={<FiFlag className="w-4 h-4" />}
                isActive={activeSubMenu === "priority"}
                currentValue={currentPriority === "All" ? "" : currentPriority}
                onMouseEnter={() => setActiveSubMenu("priority")}
                onClick={() => setActiveSubMenu(activeSubMenu === "priority" ? null : "priority")}
              >
                {activeSubMenu === "priority" && (
                  <SubMenu>
                    <button
                      onClick={() => { handlePrioritySelect("All"); closeDropdown(); }}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between ${currentPriority === "All" ? "text-blue-600 font-medium bg-blue-50/50" : "text-gray-700"}`}
                    >
                      All Priority
                      {currentPriority === "All" && <IoCheckmark className="w-4 h-4" />}
                    </button>
                    <div className="h-px bg-gray-100 my-1" />
                    {priorities?.map((p) => (
                      <button
                        key={p}
                        onClick={() => { handlePrioritySelect(p); closeDropdown(); }}
                        className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between ${currentPriority === p ? "text-blue-600 font-medium bg-blue-50/50" : "text-gray-700"}`}
                      >
                        <span>{p}</span>
                        {currentPriority === p && <IoCheckmark className="w-4 h-4" />}
                      </button>
                    ))}
                  </SubMenu>
                )}
              </MenuItem>

              {/* Project Section (Task only) */}
              {isTask && (
                <MenuItem
                  label="Projects"
                  icon={<FiLayers className="w-4 h-4" />}
                  isActive={activeSubMenu === "projects"}
                  rightContent={
                    currentProject !== "All" && selectedProjectObj && (
                      <div className="shrink-0 mr-1 flex items-center">
                        {SelectedProjectIcon ? (
                          React.createElement(SelectedProjectIcon, { className: "w-4 h-4 text-blue-600" })
                        ) : (
                          <span className="text-[10px] font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded uppercase tracking-tight max-w-[80px] truncate">
                            {selectedProjectObj.identifier}
                          </span>
                        )}
                      </div>
                    )
                  }
                  onMouseEnter={() => setActiveSubMenu("projects")}
                  onClick={() => setActiveSubMenu(activeSubMenu === "projects" ? null : "projects")}
                >
                  {activeSubMenu === "projects" && (
                    <SubMenu className="flex flex-col max-h-[350px]">
                      {/* Search Bar */}
                      <div className="p-2 border-b border-gray-100 shrink-0">
                        <div className="relative">
                          <IoSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                          <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Search projects..."
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="w-full pl-8 pr-2 py-1.5 text-xs border border-gray-100 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-gray-50/50"
                          />
                        </div>
                      </div>

                      <div className="overflow-y-auto flex-1 py-1">
                        <button
                          onClick={() => { handleProjectSelect("All"); closeDropdown(); }}
                          className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between ${currentProject === "All" ? "text-blue-600 font-medium bg-blue-50/50" : "text-gray-700"}`}
                        >
                          All Projects
                          {currentProject === "All" && <IoCheckmark className="w-4 h-4" />}
                        </button>
                        <div className="h-px bg-gray-100 my-1" />
                        
                        {isFetching && projectItems.length === 0 ? (
                          <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                          </div>
                        ) : projectItems.length > 0 ? (
                          <>
                            {projectItems.map((project) => (
                              <ProjectItemNested
                                key={project.id}
                                project={project}
                                isSelected={currentProject === project.id}
                                onSelect={() => { handleProjectSelect(project.id); closeDropdown(); }}
                              />
                            ))}

                            {/* Pagination Observer */}
                            <div className="py-1 px-3">
                              {hasMore && observerRef && (
                                <div ref={observerRef} className="h-1" />
                              )}
                              {isFetching && (
                                <div className="flex items-center justify-center py-2">
                                  <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                                </div>
                              )}
                            </div>
                          </>
                        ) : (
                          <div className="px-4 py-8 text-center text-xs text-gray-500">
                            {searchQuery ? 'No projects found' : 'No projects available'}
                          </div>
                        )}
                      </div>
                    </SubMenu>
                  )}
                </MenuItem>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default React.memo(ToolbarFilterDropdown);

