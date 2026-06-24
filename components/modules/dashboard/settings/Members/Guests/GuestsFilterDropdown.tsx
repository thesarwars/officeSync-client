/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
  useMemo,
} from "react";
import { createPortal } from "react-dom";
import FilterSVGComponent from "@/public/assets/dashboard-svg/Filter";
import { IoCheckmark, IoSearch } from "react-icons/io5";
import { FiTarget, FiLayers } from "react-icons/fi";
import { Loader2 } from "lucide-react";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useGetLibraryIcon } from "@/hooks/useIcon";
import useDebounce from "@/hooks/useDebounce";
import {
  useGetAllProjectsQuery,
  useGetProjectByIdQuery,
} from "@/lib/api/projectsApi";
import { Project } from "@/types/projects/Projects";
import MenuItem from "@/components/shared/ToolbarFilterDropdown/MenuItem";
import SubMenu from "@/components/shared/ToolbarFilterDropdown/SubMenu";
import ProjectItemNested from "@/components/shared/ToolbarFilterDropdown/ProjectItemNested";
import { GuestFilter, GuestStatus } from "./types";

interface GuestsFilterDropdownProps {
  filter: GuestFilter;
  onChange: (filter: GuestFilter) => void;
  className?: string;
}

interface DropdownPosition {
  top: string;
  left: string | number;
  shouldOpenAbove: boolean;
}

const PAGE_SIZE = 20;
const STATUS_OPTIONS: GuestStatus[] = ["Pending", "Accepted"];

const filterLabel = (filter: GuestFilter): string => {
  switch (filter.type) {
    case "status":
      return filter.status;
    case "project":
      return filter.projectName;
    default:
      return "All";
  }
};

const GuestsFilterDropdown = ({
  filter,
  onChange,
  className = "",
}: GuestsFilterDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSubMenu, setActiveSubMenu] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] =
    useState<DropdownPosition | null>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // ── Projects: search + pagination (mirrors the Task project filter) ──
  const [projectSearch, setProjectSearch] = useState("");
  const [projectPage, setProjectPage] = useState(1);
  const debouncedProjectSearch = useDebounce(projectSearch, 600);

  const { data: projectsResponse, isFetching: isProjectsFetching } =
    useGetAllProjectsQuery({
      search: debouncedProjectSearch,
      page: projectPage,
      limit: PAGE_SIZE,
    });

  const [accumulatedProjects, setAccumulatedProjects] = useState<Project[]>([]);
  const [hasMoreProjects, setHasMoreProjects] = useState(true);

  // Render-phase sync trackers (accumulate paginated results without effects).
  const [prevProjectsResponse, setPrevProjectsResponse] = useState<any>(null);
  const [prevProjectPage, setPrevProjectPage] = useState(1);

  if (
    projectsResponse !== prevProjectsResponse ||
    projectPage !== prevProjectPage
  ) {
    setPrevProjectsResponse(projectsResponse);
    setPrevProjectPage(projectPage);

    if (projectsResponse) {
      const newItems: Project[] = Array.isArray(projectsResponse.data)
        ? projectsResponse.data
        : Array.isArray(projectsResponse)
          ? projectsResponse
          : [];

      setHasMoreProjects(newItems.length >= PAGE_SIZE);
      setAccumulatedProjects((prev) => {
        if (projectPage === 1) return newItems;
        const existingIds = new Set(prev.map((p) => p.id));
        const filteredNew = newItems.filter((p) => !existingIds.has(p.id));
        return [...prev, ...filteredNew];
      });
    }
  }

  const handleProjectSearch = useCallback((query: string) => {
    setProjectSearch((prevQuery) => {
      if (prevQuery !== query) {
        setProjectPage(1);
        setAccumulatedProjects([]);
      }
      return query;
    });
  }, []);

  const handleLoadMoreProjects = useCallback(() => {
    if (hasMoreProjects && !isProjectsFetching) {
      setProjectPage((prev) => prev + 1);
    }
  }, [hasMoreProjects, isProjectsFetching]);

  const isWaitingForDebounce = projectSearch !== debouncedProjectSearch;
  const isFetchingProjects = isProjectsFetching || isWaitingForDebounce;

  const { observerRef } = useInfiniteScroll({
    onLoadMore: handleLoadMoreProjects,
    hasMore: hasMoreProjects,
    isLoading: isFetchingProjects,
  });

  // Resolve the selected project (it may not be on the current page).
  const { data: selectedProjectDetails } = useGetProjectByIdQuery(
    filter.type === "project" ? filter.projectId : "",
    { skip: filter.type !== "project" },
  );

  const selectedProjectObj = useMemo(() => {
    if (filter.type !== "project") return undefined;
    return (
      accumulatedProjects.find((p) => p.id === filter.projectId) ||
      (selectedProjectDetails as Project | undefined)
    );
  }, [filter, accumulatedProjects, selectedProjectDetails]);

  const SelectedProjectIcon = useGetLibraryIcon(selectedProjectObj?.icon as any);

  // Focus the search field when the projects submenu opens.
  useEffect(() => {
    if (activeSubMenu === "projects" && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [activeSubMenu]);

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
    setActiveSubMenu(null);
    setDropdownPosition(null);
    handleProjectSearch("");
  }, [handleProjectSearch]);

  // ── Positioning (portal, flip above/below, right-align on overflow) ──
  const updatePosition = useCallback(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const DROPDOWN_WIDTH = 240;
      const DROPDOWN_HEIGHT = 200;

      const spaceBelow = window.innerHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;
      const shouldOpenAbove =
        spaceBelow < DROPDOWN_HEIGHT && spaceAbove > spaceBelow;

      let leftPosition: string | number;
      if (buttonRect.left + DROPDOWN_WIDTH > window.innerWidth - 16) {
        leftPosition = `${buttonRect.right - DROPDOWN_WIDTH}px`;
      } else {
        leftPosition = `${buttonRect.left}px`;
      }

      setDropdownPosition({
        top: shouldOpenAbove
          ? `${buttonRect.top - 8}px`
          : `${buttonRect.bottom + 8}px`,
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

  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        closeDropdown();
      }
    },
    [closeDropdown],
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen, handleClickOutside]);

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

  const hasFilter = filter.type !== "all";

  const selectStatus = (status: GuestStatus | "All") => {
    onChange(status === "All" ? { type: "all" } : { type: "status", status });
    closeDropdown();
  };

  const selectProject = (project: Project | null) => {
    onChange(
      project
        ? { type: "project", projectId: project.id, projectName: project.name }
        : { type: "all" },
    );
    closeDropdown();
  };

  const statusRowClass = (active: boolean) =>
    `w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between ${
      active ? "text-blue-600 font-medium bg-blue-50/50" : "text-gray-700"
    }`;

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center sm:justify-start gap-2 h-10 px-3 rounded-lg border transition-colors w-full sm:w-auto ${
          hasFilter || isOpen
            ? "border-blue-500 bg-blue-50/60"
            : "border-gray-200 hover:bg-gray-50"
        } ${className}`}
        title="Filter guests"
      >
        <FilterSVGComponent color={hasFilter || isOpen ? "#2563eb" : "#71717A"} />
        <span
          className={`text-sm font-medium truncate max-w-[140px] ${
            hasFilter || isOpen ? "text-blue-700" : "text-gray-700"
          }`}
        >
          {filterLabel(filter)}
        </span>
      </button>

      {isOpen &&
        dropdownPosition &&
        createPortal(
          <div
            ref={dropdownRef}
            style={dropdownStyle}
            onMouseLeave={() => {
              closeTimeoutRef.current = setTimeout(
                () => setActiveSubMenu(null),
                300,
              );
            }}
            onMouseEnter={() => {
              if (closeTimeoutRef.current)
                clearTimeout(closeTimeoutRef.current);
            }}
            className="bg-white rounded-lg shadow-xl border border-gray-200 py-1.5 animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5"
          >
            <div className="flex flex-col">
              {/* Status — flat options */}
              <button
                onClick={() => selectStatus("All")}
                onMouseEnter={() => setActiveSubMenu(null)}
                className={statusRowClass(filter.type === "all")}
              >
                All
                {filter.type === "all" && <IoCheckmark className="w-4 h-4" />}
              </button>

              {STATUS_OPTIONS.map((status) => {
                const active =
                  filter.type === "status" && filter.status === status;
                return (
                  <button
                    key={status}
                    onClick={() => selectStatus(status)}
                    onMouseEnter={() => setActiveSubMenu(null)}
                    className={statusRowClass(active)}
                  >
                    <span className="flex items-center gap-2">
                      <FiTarget
                        className={`w-4 h-4 ${
                          active ? "text-blue-600" : "text-gray-400"
                        }`}
                      />
                      {status}
                    </span>
                    {active && <IoCheckmark className="w-4 h-4" />}
                  </button>
                );
              })}

              <div className="h-px bg-gray-100 my-1" />

              {/* Projects — nested submenu (same as Task project filter) */}
              <MenuItem
                label="Projects"
                icon={<FiLayers className="w-4 h-4" />}
                isActive={activeSubMenu === "projects"}
                rightContent={
                  filter.type === "project" &&
                  selectedProjectObj && (
                    <div className="shrink-0 mr-1 flex items-center">
                      {SelectedProjectIcon ? (
                        React.createElement(SelectedProjectIcon, {
                          className: "w-4 h-4 text-blue-600",
                        })
                      ) : (
                        <span className="text-[10px] font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded uppercase tracking-tight max-w-[80px] truncate">
                          {selectedProjectObj.identifier || selectedProjectObj.name}
                        </span>
                      )}
                    </div>
                  )
                }
                onMouseEnter={() => setActiveSubMenu("projects")}
                onClick={() =>
                  setActiveSubMenu(
                    activeSubMenu === "projects" ? null : "projects",
                  )
                }
              >
                {activeSubMenu === "projects" && (
                  <SubMenu className="flex flex-col max-h-[350px]">
                    {/* Search */}
                    <div className="p-2 border-b border-gray-100 shrink-0">
                      <div className="relative">
                        <IoSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          placeholder="Search projects..."
                          value={projectSearch}
                          onChange={(e) => handleProjectSearch(e.target.value)}
                          className="w-full pl-8 pr-2 py-1.5 text-xs border border-gray-100 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-gray-50/50"
                        />
                      </div>
                    </div>

                    <div className="overflow-y-auto flex-1 py-1">
                      {/* All Projects (clears project filter) */}
                      <button
                        onClick={() => selectProject(null)}
                        className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between ${
                          filter.type !== "project"
                            ? "text-blue-600 font-medium bg-blue-50/50"
                            : "text-gray-700"
                        }`}
                      >
                        All Projects
                        {filter.type !== "project" && (
                          <IoCheckmark className="w-4 h-4" />
                        )}
                      </button>
                      <div className="h-px bg-gray-100 my-1" />

                      {isFetchingProjects && accumulatedProjects.length === 0 ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                        </div>
                      ) : accumulatedProjects.length > 0 ? (
                        <>
                          {accumulatedProjects.map((project) => (
                            <ProjectItemNested
                              key={project.id}
                              project={project}
                              isSelected={
                                filter.type === "project" &&
                                filter.projectId === project.id
                              }
                              onSelect={() => selectProject(project)}
                            />
                          ))}

                          {/* Pagination observer */}
                          <div className="py-1 px-3">
                            {hasMoreProjects && observerRef && (
                              <div ref={observerRef} className="h-1" />
                            )}
                            {isFetchingProjects && (
                              <div className="flex items-center justify-center py-2">
                                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                              </div>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="px-4 py-8 text-center text-xs text-gray-500">
                          {projectSearch
                            ? "No projects found"
                            : "No projects available"}
                        </div>
                      )}
                    </div>
                  </SubMenu>
                )}
              </MenuItem>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default React.memo(GuestsFilterDropdown);
