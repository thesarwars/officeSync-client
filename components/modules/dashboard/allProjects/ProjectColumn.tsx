"use client";
import React, { useState, useMemo, useCallback, memo } from "react";
import { useDroppable } from "@dnd-kit/core";
import { FiPlus } from "react-icons/fi";
import ProjectCard from "./ProjectCard";
import CreateProjectDrawer from "./CreateProjectDrawer";
import { ProjectStatus as Status } from "@/types/projects/Projects";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useProjectStatusData } from "../../../../hooks/projects/useProjectStatusData";

interface ProjectColumnProps {
  status: Status;
  borderColor: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
}

const getColorClasses = (color: string) => {
  if (!color) return {
    bg: "bg-gray-100",
    border: "border-gray-500",
    text: "text-gray-700",
    dot: "bg-gray-500",
    lengthbg: "bg-gray-200",
  };

  const colorMap: Record<string, {
    bg: string;
    border: string;
    text: string;
    dot: string;
    lengthbg: string;
  }> = {
    "bg-purple-500": { bg: "bg-purple-100", border: "border-purple-500", text: "text-purple-500", dot: "bg-purple-500", lengthbg: "bg-purple-200" },
    "bg-lime-500": { bg: "bg-lime-100", border: "border-lime-500", text: "text-lime-500", dot: "bg-lime-500", lengthbg: "bg-lime-200" },
    "bg-yellow-500": { bg: "bg-yellow-100", border: "border-yellow-500", text: "text-yellow-500", dot: "bg-yellow-500", lengthbg: "bg-yellow-200" },
    "bg-fuchsia-500": { bg: "bg-fuchsia-100", border: "border-fuchsia-500", text: "text-fuchsia-500", dot: "bg-fuchsia-500", lengthbg: "bg-fuchsia-200" },
    "bg-green-500": { bg: "bg-green-100", border: "border-green-500", text: "text-green-500", dot: "bg-green-500", lengthbg: "bg-green-200" },
    "bg-red-500": { bg: "bg-red-100", border: "border-red-500", text: "text-red-500", dot: "bg-red-500", lengthbg: "bg-red-200" },
  };

  if (colorMap[color]) return colorMap[color];

  return {
    bg: "bg-gray-100",
    border: "border-gray-500",
    text: "text-gray-700",
    dot: "bg-gray-500",
    lengthbg: "bg-gray-200",
  };
};

// ─── Column Body ───────────────────────────────────────────────────────────────
// Contains all expensive rendering: data fetching, project list, infinite scroll.
// Wrapped in React.memo so it only re-renders when its own data changes.
// Does NOT call useDroppable, so dnd-kit pointer-move events never reach it.
const ProjectColumnBody = memo(({
  status,
  borderColor,
  sortBy,
  sortOrder,
  priorityFilter,
}: ProjectColumnProps) => {
   //console.log(`📂 [Render] ProjectColumnBody: ${status?.name}`);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { 
    projects: rawProjects, 
    hasMore, 
    isFetching, 
    fetchNextPage, 
    isFetchingNextPage,
    isLoading
  } = useProjectStatusData({
    statusId: status.id,
    limit: 15,
    sortBy,
    sortOrder,
    priority: priorityFilter,
  });

  const projects = rawProjects;

  // Infinite scroll hook
  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore,
    isLoading: isFetching,
  });

  const colorClasses = useMemo(() => getColorClasses(status.color), [status.color]);
  const isHex = useMemo(() => status.color?.startsWith("#"), [status.color]);

  const handleOpenDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const handleCloseDrawer = useCallback(() => setIsDrawerOpen(false), []);

  return (
    <div
      className={`w-80 p-4 bg-white rounded-lg shadow-md border-t-2 shrink-0 h-full flex flex-col ${!isHex ? borderColor : ""}`}
      style={isHex ? { borderTopColor: status?.color } : {}}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div
          className={`flex items-center gap-1 border rounded-full px-3 py-1 ${colorClasses?.border} ${colorClasses?.bg}`}
          style={isHex ? { borderColor: status?.color, backgroundColor: `${status?.color}15` } : {}}
        >
          <div
            className={`w-3 h-3 rounded-full border-2 ${colorClasses?.border} ${colorClasses?.bg}`}
            style={isHex ? { borderColor: status?.color, backgroundColor: `${status?.color}15` } : {}}
          >
            <div 
              className={`w-full h-full rounded-full ${colorClasses?.dot}`} 
              style={isHex ? { backgroundColor: status?.color } : {}}
            />
          </div>
          <span
            className={`font-medium flex items-center gap-3 ${colorClasses?.text}`}
            style={isHex ? { color: status?.color } : {}}
          >
            {status?.name}
            <span
              className={`text-gray-500 rounded-full w-5 h-5 text-xs flex items-center justify-center ${colorClasses?.lengthbg}`}
              style={isHex ? { backgroundColor: `${status?.color}30` } : {}}
            >
              {projects?.length}
            </span>
          </span>
        </div>
        <button
          onClick={handleOpenDrawer}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <FiPlus className="w-4 h-4 text-[#2563eb]" />
        </button>
      </div>

      {/* Projects */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-200">
        {(isLoading || isFetching) && projects?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="mt-2 text-sm text-gray-500">Loading projects...</span>
          </div>
        ) : (
          <>
            {projects?.map((project) => (
              <ProjectCard key={project?.id} project={project} />
            ))}
            
            {/* Infinite scroll sentinel */}
            {hasMore && observerRef && <div key={projects?.length} ref={observerRef} className="h-1" />}
            
            {/* Loading indicator for infinite scroll */}
            {isFetchingNextPage && (
              <div className="flex items-center justify-center py-2">
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <span className="ml-2 text-xs text-gray-500">Loading...</span>
              </div>
            )}

            {/* End of list message */}
            {!hasMore && projects?.length > 0 && (
              <div className="flex items-center justify-center py-4 text-gray-400 text-xs italic text-center">
                No more projects
              </div>
            )}

            {/* Empty state message */}
            {!(isLoading || isFetching) && projects?.length === 0 && (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-sm italic text-center">
                No projects found
              </div>
            )}
          </>
        )}
      </div>

      {/* CreateProjectDrawer */}
      {isDrawerOpen && (
        <CreateProjectDrawer
          isOpen={isDrawerOpen}
          onClose={handleCloseDrawer}
          initialStatusId={status?.id}
        />
      )}
    </div>
  );
});

ProjectColumnBody.displayName = "ProjectColumnBody";

// ─── Column Shell ─────────────────────────────────────────────────────────────
// Thin wrapper that owns useDroppable(). This component WILL re-render during
// drag (because dnd-kit fires all droppable subscribers on every pointer-move),
// but since it renders nothing itself — just set the ref on a div — this
// re-render is completely free. The expensive ProjectColumnBody is shielded.
const ProjectColumn = memo(({
  status,
  borderColor,
  sortBy,
  sortOrder,
  priorityFilter,
}: ProjectColumnProps) => {
 //console.log(`📂 [Render] ProjectColumn: ${status?.name}`);
  const { setNodeRef } = useDroppable({
    id: status.id,
  });

  return (
    <div ref={setNodeRef} className="shrink-0">
      <ProjectColumnBody
        status={status}
        borderColor={borderColor}
        sortBy={sortBy}
        sortOrder={sortOrder}
        priorityFilter={priorityFilter}
      />
    </div>
  );
});

ProjectColumn.displayName = "ProjectColumn";

export default ProjectColumn;
