/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useGlobalSearchQuery } from "@/lib/api/searchApi";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { Loader2, Hash, Layers } from "lucide-react";
import { useRouter } from "next/navigation";
import { useGetLibraryIcon, useGetTeamIcon } from "@/hooks/useIcon";
import Image from "next/image";

interface GlobalSearchResultProps {
  query: string;
  onClose: () => void;
  className?: string;
}

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const formatted = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  }).replace(",", "");
  return formatted.toLowerCase(); // jan 26 2026
};

// Component defined outside to avoid "created during render" lint
const SearchResultRow = ({ item, type, onClick }: { item: any, type: "project" | "task", onClick: () => void }) => {
  const libIcon = useGetLibraryIcon(item.icon || (type === "task" ? item.project?.icon : null));
  const teamIcon = useGetTeamIcon(item.team?.icon);
  
  const statusColor = item?.status?.color || "#D1D5DB";
  const identifier = type === "project" ? item?.identifier : item?.taskIdentifier;
  const createdAt = formatDate(item?.createdAt);
  
  return (
    <button
      onClick={onClick}
      className="w-full flex items-start gap-4 px-4 py-3.5 hover:bg-gray-50/80 transition-all border-b border-gray-100/60 last:border-none text-left group"
    >
      {/* Icon Section */}
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all border mt-0.5 ${
        type === "project" 
          ? "bg-white border-blue-100 text-blue-600 group-hover:border-blue-200 group-hover:shadow-sm" 
          : "bg-white border-emerald-100 text-emerald-600 group-hover:border-emerald-200 group-hover:shadow-sm"
      }`}>
        {libIcon ? React.createElement(libIcon, { size: 22 }) : (
          type === "project" ? <Layers size={20} /> : <Hash size={20} />
        )}
      </div>

      {/* Content Section */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        {/* Top Row: Status, Name, Identifier */}
        <div className="flex items-center gap-2">
          <div 
             className="w-2.5 h-2.5 rounded-full border border-white shadow-[0_0_0_1px_rgba(0,0,0,0.05)] shrink-0" 
             style={{ backgroundColor: statusColor }}
             title={item?.status?.name || "No status"}
          />
          <span className="text-sm font-bold text-gray-900 truncate tracking-tight">
            {item?.name}
          </span>
          {identifier && (
            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border uppercase shrink-0 ${
              type === "project" 
                ? "text-blue-600 bg-blue-50/50 border-blue-100" 
                : "text-emerald-600 bg-emerald-50/50 border-emerald-100"
            }`}>
              {identifier}
            </span>
          )}
        </div>
        
        {/* Bottom Row: Lead/Team (Left) and Date (Right) */}
        <div className="flex items-center justify-between gap-2">
          {/* Left: Metadata Group */}
          <div className="flex items-center gap-3 min-w-0">
            {/* Avatars Group */}
            <div className="flex -space-x-2 shrink-0">
              {item?.lead && (
                <div 
                  className="relative w-7 h-7 rounded-full border-2 border-white shadow-sm ring-1 ring-black/5 overflow-hidden bg-indigo-50 flex items-center justify-center" 
                  title={`Lead: ${item?.lead?.displayName}`}
                >
                  {item?.lead?.avatarUrl ? (
                    <Image src={item?.lead?.avatarUrl} alt={item?.lead?.displayName} fill className="object-cover" />
                  ) : (
                    <span className="text-[10px] font-bold text-indigo-600 uppercase">{item?.lead?.displayName?.[0]}</span>
                  )}
                </div>
              )}
              {item?.createdBy && (
                <div 
                  className="relative w-7 h-7 rounded-full border-2 border-white shadow-sm ring-1 ring-black/5 overflow-hidden bg-gray-50 flex items-center justify-center" 
                  title={`Creator: ${item?.createdBy?.displayName}`}
                >
                  {item?.createdBy?.avatarUrl ? (
                    <Image src={item?.createdBy?.avatarUrl} alt={item?.createdBy?.displayName} fill className="object-cover" />
                  ) : (
                    <span className="text-[10px] font-bold text-gray-400 uppercase">{item?.createdBy?.displayName?.[0]}</span>
                  )}
                </div>
              )}
            </div>

            {/* Team Icon */}
            {item?.team && (
              <div className="p-1 rounded-md text-gray-400 border border-gray-100 flex items-center justify-center shrink-0" title={`Team: ${item?.team?.name}`}>
                {teamIcon ? React.createElement(teamIcon, { size: 14 }) : null}
              </div>
            )}

            {/* In Project (for Tasks) */}
            {type === "task" && item?.project && (
              <span className="text-[11px] text-gray-400 font-medium truncate italic">
                {item?.project?.name}
              </span>
            )}
          </div>

          {/* Right: Date */}
          <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap lowercase shrink-0">
            {createdAt}
          </span>
        </div>
      </div>
    </button>
  );
};

const GlobalSearchResult = ({ query, onClose, className = "" }: GlobalSearchResultProps) => {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<{ projects: any[]; tasks: any[]; hasMore: boolean }>({
    projects: [],
    tasks: [],
    hasMore: true,
  });
  const [lastResponse, setLastResponse] = useState<any>(null);

  const { data, isFetching, isLoading } = useGlobalSearchQuery(
    { query, page, limit: 10 },
    { skip: !query }
  );

  const [prevQuery, setPrevQuery] = useState(query);

  if (query !== prevQuery) {
    setPrevQuery(query);
    setPage(1);
    setResults({ projects: [], tasks: [], hasMore: true });
    setLastResponse(null);
  }

  if (data && data !== lastResponse) {
    setLastResponse(data);
    const searchData = data?.data || {};
    const newProjects = searchData?.projects || [];
    const newTasks = searchData?.tasks || [];
    const hasMoreItems = newProjects?.length >= 10 || newTasks?.length >= 10;

    setResults((prev) => {
      if (page === 1) {
        return { projects: newProjects, tasks: newTasks, hasMore: hasMoreItems };
      }
      const existingProjectIds = new Set(prev?.projects?.map((p) => p?.id));
      const filteredNewProjects = newProjects.filter((p: any) => !existingProjectIds.has(p?.id));
      const existingTaskIds = new Set(prev?.tasks?.map((t) => t?.id));
      const filteredNewTasks = newTasks.filter((t: any) => !existingTaskIds.has(t?.id));

      return {
        projects: [...prev.projects, ...filteredNewProjects],
        tasks: [...prev.tasks, ...filteredNewTasks],
        hasMore: hasMoreItems,
      };
    });
  }

  const handleLoadMore = () => {
    if (results.hasMore && !isFetching && !isLoading) {
      setPage((prev) => prev + 1);
    }
  };

  const { observerRef } = useInfiniteScroll({
    onLoadMore: handleLoadMore,
    hasMore: results.hasMore,
    isLoading: isFetching || isLoading,
  });

  const handleItemClick = (type: "project" | "task", id: string) => {
    router.push(`/${type}/${id}`);
    onClose();
  };

  if (!query) return null;

  const hasResults = results?.projects?.length > 0 || results?.tasks?.length > 0;

  const containerBg = className.includes("bg-") ? "" : "bg-white";

  return (
    <div className={`${containerBg} border border-gray-200 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.12)] overflow-hidden flex flex-col max-h-[450px] ring-1 ring-black/5 ${className}`}>
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {isLoading && page === 1 ? (
          <div className="flex flex-col items-center justify-center p-16 space-y-4">
            <div className="relative">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600/80" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
              </div>
            </div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-widest">Searching</p>
          </div>
        ) : !hasResults && !isFetching ? (
          <div className="p-16 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gray-50 text-gray-300 mb-4 rotate-12 group-hover:rotate-0 transition-transform">
              <Hash size={32} />
            </div>
            <p className="text-base font-bold text-gray-900">No matches found</p>
            <p className="text-sm text-gray-400 mt-1 max-w-[200px] mx-auto leading-relaxed">
              We couldn&quot;t find any results for &quot;{query}&quot;. Try different keywords.
            </p>
          </div>
        ) : (
          <div className="py-2">
            {results?.projects?.length > 0 && (
              <div className="mb-3">
                <div className="px-5 py-2.5 text-[10px] font-black text-gray-400 uppercase tracking-[.25em] flex items-center justify-between">
                  <span>Projects</span>
                  <span className="w-8 h-px bg-gray-100" />
                </div>
                {results?.projects?.map((project) => (
                  <SearchResultRow 
                    key={project?.id} 
                    item={project} 
                    type="project" 
                    onClick={() => handleItemClick("project", project?.id)} 
                  />
                ))}
              </div>
            )}

            {results?.tasks?.length > 0 && (
              <div className="mb-3">
                <div className="px-5 py-2.5 text-[10px] font-black text-gray-400 uppercase tracking-[.25em] flex items-center justify-between">
                  <span>Tasks</span>
                  <span className="w-8 h-px bg-gray-100" />
                </div>
                {results?.tasks?.map((task) => (
                  <SearchResultRow 
                    key={task?.id} 
                    item={task} 
                    type="task" 
                    onClick={() => handleItemClick("task", task?.id)} 
                  />
                ))}
              </div>
            )}

            <div className="py-6 px-4">
              {results?.hasMore ? (
                <div ref={observerRef as any} className="flex justify-center">
                  <div className="flex gap-1.5">
                    <div className="w-1.5 h-1.5 bg-blue-600/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-blue-600/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-blue-600/40 rounded-full animate-bounce" />
                  </div>
                </div>
              ) : hasResults && (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-[2px] bg-gray-100 rounded-full" />
                  <span className="text-[10px] text-gray-300 font-bold uppercase tracking-[.3em]">
                    End of results
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalSearchResult;
