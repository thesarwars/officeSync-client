/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, useEffect, useMemo } from "react";
import { IoArrowBack, IoSearch } from "react-icons/io5";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { AiOutlinePlusCircle } from "react-icons/ai";
import { LuFolderPlus, LuAlarmClockCheck } from "react-icons/lu";
import { useRouter } from "next/navigation";
import { useGetAllProjectsQuery, useLinkEmailToProjectMutation } from "@/lib/api/projectsApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import CreateProjectDrawer from "../allProjects/CreateProjectDrawer";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";

import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

interface EmailDetailsHeaderProps {
  subject: string;
  conversationId: string;
  hideActions?: boolean; // Hide the dropdown menu when viewing from linked emails
  onBack?: () => void; // Callback to go back to previous state
  hasReminder?: boolean;
}

const ProjectItem = ({ project, onLink, isLinking }: { project: any, onLink: (id: string) => void, isLinking: boolean }) => {
  const icon = project?.icon || "";
  const identifier = project?.identifier || "";
  
  const ProjectIcon = useMemo(() => {
    if (!icon) return null;
    return getLibraryIcon(icon);
  }, [icon]);

  return (
    <button
      onClick={() => onLink(project.id)}
      disabled={isLinking}
      className="flex flex-col items-start w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 text-left"
    >
      <div className="flex items-center gap-2 w-full">
        {ProjectIcon ? (
          <div className="w-5 h-5 flex items-center justify-center rounded bg-gray-50">
            {React.createElement(ProjectIcon, { className: "w-4 h-4 text-blue-600" })}
          </div>
        ) : identifier && (
          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1 rounded">
            {identifier}
          </span>
        )}
        <span className="font-medium truncate flex-1">{project?.name || project?.projectName}</span>
      </div>
      <span className="text-[10px] text-gray-400 ml-7">
        {project?.startDate ? new Date(project?.startDate).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        }) : "Date unknown"}
      </span>
    </button>
  );
};

const EmailDetailsHeader = ({ subject, conversationId, hideActions = false, onBack, hasReminder }: EmailDetailsHeaderProps) => {
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLinkDropdown, setShowLinkDropdown] = useState(false);
  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [projectsData, setProjectsData] = useState<{ items: any[], hasMore: boolean }>({ items: [], hasMore: true });
  const [prevSearch, setPrevSearch] = useState("");

  const debouncedSearch = useDebounce(searchQuery, 600);

  const { 
    data: projectsResponse, 
    isLoading: isLoadingProjects, 
    isFetching: isFetchingProjects,
    error: projectError 
  } = useGetAllProjectsQuery({
    search: debouncedSearch,
    page,
    limit: 20
  }, {
    skip: !showLinkDropdown
  });

  const [lastResponse, setLastResponse] = useState<any>(null);

  // Reset when search changes (in render to avoid cascading effects)
  if (prevSearch !== debouncedSearch) {
    setPrevSearch(debouncedSearch);
    setPage(1);
    setProjectsData({ items: [], hasMore: true });
    setLastResponse(null);
  }

  // Accumulate Projects during render
  if (projectsResponse && projectsResponse !== lastResponse) {
    setLastResponse(projectsResponse);
    const newItems = Array.isArray(projectsResponse.data) ? projectsResponse.data : (Array.isArray(projectsResponse) ? projectsResponse : []);
    const hasMoreItems = newItems.length >= 20; // limit is 20

    setProjectsData(prev => {
      if (page === 1) {
        return { items: newItems, hasMore: hasMoreItems };
      }
      const existingIds = new Set(prev.items.map(p => p.id));
      const filteredNew = newItems.filter((p: any) => !existingIds.has(p.id));
      return { 
        items: [...prev.items, ...filteredNew], 
        hasMore: hasMoreItems 
      };
    });
  }

  const handleLoadMore = () => {
    if (projectsData.hasMore && !isFetchingProjects && !isLoadingProjects) {
      setPage(prev => prev + 1);
    }
  };

  const { observerRef } = useInfiniteScroll({
    onLoadMore: handleLoadMore,
    hasMore: projectsData.hasMore,
    isLoading: isFetchingProjects
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const [linkEmail, { isLoading: isLinking }] = useLinkEmailToProjectMutation();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
        setShowLinkDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLinkToProject = async (projectId: string | number) => {
    // console.log("projectId", projectId, "conversationId", conversationId);
    try {
      await linkEmail({
        id: projectId,
        data: {
          conversationId,
          subjectSnapshot: subject || null,
        },
      }).unwrap();
      toast.success("Email linked to project successfully");
      setShowDropdown(false);
      setShowLinkDropdown(false);
    } catch (error: any) {
      // console.error("Failed to link email to project:", error);
      toast.error(error?.data?.message || "Failed to link email to project");
    }
  };

  return (
    <>
      <div className="shrink-0 p-3 sm:p-6 pb-2 sm:pb-4">
        {/* Back button - Mobile only */}
        {!onBack && (
          <button
            onClick={() => router.push("/inbox")}
            className="lg:hidden flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <IoArrowBack className="w-5 h-5" />
            <span className="text-sm font-medium">Back to Inbox</span>
          </button>
        )}

        <div className="bg-white border border-gray-200 rounded-lg p-3 sm:p-4 flex items-center gap-3 relative" ref={dropdownRef}>
          {onBack && (
            <button
              onClick={onBack}
              className="shrink-0 p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-600 hover:text-gray-900"
              title="Back"
            >
              <IoArrowBack className="w-5 h-5" />
            </button>
          )}
          <h1 className="text-lg sm:text-xl font-semibold text-gray-900 truncate flex-1 pr-4 flex items-center gap-2">
            {subject}
            {hasReminder && (
              <LuAlarmClockCheck className="w-5 h-5 text-blue-600 shrink-0" title="Has active reminder" />
            )}
          </h1>
          
          {!hideActions && (
            <>
              <button 
                onClick={() => setShowDropdown(!showDropdown)}
                className="p-1.5 hover:bg-gray-100 rounded-md transition-colors shrink-0"
              >
                <HiOutlineDotsVertical className="w-5 h-5 text-gray-600" />
              </button>

              {showDropdown && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 w-64 py-1">
                  {/* Create new Project */}
                  <button
                    onClick={() => {
                      setIsCreateDrawerOpen(true);
                      setShowDropdown(false);
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <AiOutlinePlusCircle className="w-4 h-4 text-gray-500" />
                    <span>Create new project</span>
                  </button>

                  {/* Link with Existing Project */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowLinkDropdown(!showLinkDropdown);
                      }}
                      className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <LuFolderPlus className="w-4 h-4 text-gray-500" />
                        <span>Link with Existing project</span>
                      </div>
                      <span className="text-gray-400">{showLinkDropdown ? '‹' : '›'}</span>
                    </button>

                    {showLinkDropdown && (
                      <div 
                        className="absolute top-full right-0 mt-2 sm:top-0 sm:right-full sm:mr-1 sm:mt-0 bg-white border border-gray-200 rounded-lg shadow-lg z-30 w-64 flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="p-2 border-b border-gray-100">
                          <div className="relative">
                            <IoSearch className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                            <input
                              type="text"
                              placeholder="Search projects..."
                              autoFocus
                              className="w-full pl-7 pr-2 py-1.5 text-xs border border-gray-200 rounded focus:outline-none focus:border-blue-500"
                              value={searchQuery}
                              onChange={handleSearchChange}
                            />
                          </div>
                        </div>
                        
                        <div className="max-h-60 overflow-y-auto py-1 scrollbar-thin">
                          {isLoadingProjects && page === 1 ? (
                            <div className="flex items-center justify-center p-4">
                              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                            </div>
                          ) : projectError ? (
                            <div className="px-4 py-3 text-xs text-red-500 text-center italic">
                              Failed to load projects
                            </div>
                          ) : projectsData?.items?.length > 0 ? (
                            <>
                              {projectsData?.items?.map((project: any) => (
                                <ProjectItem 
                                  key={project?.id} 
                                  project={project} 
                                  onLink={handleLinkToProject} 
                                  isLinking={isLinking} 
                                />
                              ))}

                              {/* Infinite Scroll & Loading Indicators */}
                              <div className="py-2 px-4">
                                {projectsData.hasMore && observerRef && (
                                  <div ref={observerRef} key={isFetchingProjects ? 'loading' : 'idle'} className="h-1" />
                                )}
                                
                                {projectsData.hasMore && isFetchingProjects && page > 1 && (
                                  <div className="flex items-center justify-center p-2">
                                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                                  </div>
                                )}

                                {!projectsData.hasMore && projectsData.items.length > 0 && (
                                  <div className="text-[10px] text-center text-gray-400 font-medium py-1 uppercase tracking-wider">
                                    No more projects
                                  </div>
                                )}
                              </div>
                            </>
                          ) : (
                            <div className="px-4 py-3 text-xs text-gray-500 text-center italic">
                              {searchQuery ? "No matches found" : "No projects found"}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <CreateProjectDrawer 
        isOpen={isCreateDrawerOpen} 
        onClose={() => setIsCreateDrawerOpen(false)}
        conversationId={conversationId}
        subjectSnapshot={subject}
      />
    </>
  );
};

export default EmailDetailsHeader;
