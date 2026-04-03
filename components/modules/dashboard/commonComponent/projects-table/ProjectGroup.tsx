/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { memo } from "react";
import { FaCaretDown } from "react-icons/fa6";
import ProjectRow from "./ProjectRow";
import { ProjectStatus as StatusData } from "@/types/projects/Projects";
import { useProjectStatusData } from "../../../../../hooks/projects/useProjectStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

interface ProjectGroupProps {
    status: StatusData;
    sortBy?: string;
    sortOrder?: string;
    priorityFilter?: string;
    // isExpanded is computed in the parent so memo can bail out correctly:
    // only the toggled group's boolean changes — all other groups stay stable.
    isExpanded: boolean;
    toggleGroup: (status: string) => void;
    // Set<string> instead of string[] so memo comparison doesn't fail on reference changes
    expandedProjectIds: Set<string>;
    toggleProjectTasks: (projectName: string, event: React.MouseEvent) => void;
    handleProjectClick: (projectId: string, event: React.MouseEvent) => void;
    handleCreateTask: (project: { id: string; name: string; icon: string | null }, event: React.MouseEvent) => void;
    handleDeleteProject: (id: string, name: string) => void;
    formatDate: (dateString: string | undefined) => string;
    hideActions?: boolean;
    hideTasks?: boolean;
    isMyView?: boolean;
    deletedOnly?: boolean;
    handleRestoreProject: (id: string, name: string) => void;
}

const ProjectGroup = memo(({
    status,
    sortBy,
    sortOrder,
    priorityFilter,
    isExpanded,
    toggleGroup,
    expandedProjectIds,
    toggleProjectTasks,
    handleProjectClick,
    handleCreateTask,
    handleDeleteProject,
    formatDate,
    hideActions,
    hideTasks,
    isMyView,
    deletedOnly,
    handleRestoreProject,
}: ProjectGroupProps) => {
    //console.log("🎨 [Render] ProjectGroup");
    const isHex = status?.color?.startsWith("#");

    const {
        projects: rawProjects,
        hasMore,
        isFetching,
        isLoading,
        fetchNextPage,
        isFetchingNextPage
    } = useProjectStatusData({
        statusId: status.id,
        limit: 20,
        sortBy,
        sortOrder,
        priority: priorityFilter,
        isMyView,
        deletedOnly,
    });

    const { observerRef } = useInfiniteScroll({
        onLoadMore: fetchNextPage,
        hasMore,
        isLoading: isFetching || isLoading,
    });

    // Map logic
    const projects = React.useMemo(() => {
        return rawProjects?.map((p: any) => ({
            id: p?.id,
            icon: p?.icon,
            name: p?.name,
            team: p?.team,
            priority: p?.priority || "---",
            lead: p?.lead,
            assignees: p?.assignees || [],
            endDate: p?.endDate,
            startDate: p?.startDate,
            status: p?.status,
            taskCount: p?.taskCount,
            isDeleted: p?.isDeleted,
        }));
    }, [rawProjects]);

    return (
        <div key={status?.id}>
            {/* Group Header */}
            <button
                onClick={() => toggleGroup(status?.name)}
                className={`w-full px-6 py-2 flex items-center gap-2 border-b border-gray-200 hover:opacity-80 transition-all text-left group`}
                style={isHex ? { backgroundColor: `${status?.color}15` } : {}}
            >
                <FaCaretDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${
                        isExpanded ? "" : "-rotate-90"
                    }`}
                />
                <div
                    className={`w-3 h-3 rounded-full ${!isHex ? status?.color : ""}`}
                    style={isHex ? { backgroundColor: status?.color } : {}}
                />
                <span className="text-sm font-medium text-gray-950 flex items-center gap-2">
                    {status?.name}
                    <span 
                        className="text-[10px] text-gray-500 bg-gray-100 rounded-full w-4 h-4 flex items-center justify-center border border-gray-200"
                        style={isHex ? { backgroundColor: `${status?.color}20`, borderColor: `${status?.color}40`, color: status?.color } : {}}
                    >
                        {projects?.length || 0}
                    </span>
                </span>
            </button>

            {/* Project Rows */}
            {isExpanded && (
                <>
                    {projects?.map((project, index) => (
                        <ProjectRow
                            key={project?.id}
                            project={project as any}
                            index={index}
                            onProjectClick={handleProjectClick}
                            onToggleTasks={toggleProjectTasks}
                            isExpanded={expandedProjectIds.has(project?.name)}
                            onCreateTask={handleCreateTask}
                            formatDate={formatDate}
                            onDeleteProject={handleDeleteProject}
                            hideActions={hideActions}
                            hideTasks={hideTasks}
                            deletedOnly={deletedOnly}
                            onRestoreProject={handleRestoreProject}
                        />
                    ))}

                    {/* Infinite Scroll Sentinel & Indicators */}
                    <div className="bg-white">
                        {hasMore && <div key={projects?.length} ref={observerRef} className="h-1" />}

                        {isFetchingNextPage && (
                            <div className="flex items-center justify-center py-4">
                                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-xs text-gray-500">
                                    Loading more {status?.name} projects...
                                </span>
                            </div>
                        )}

                        {!hasMore && projects?.length > 0 && (
                            <div className="flex items-center justify-center py-4 text-gray-400 text-xs italic border-t border-gray-50">
                                No more projects in {status?.name}
                            </div>
                        )}

                        {(isLoading || isFetching) && projects?.length === 0 && (
                            <div className="flex items-center justify-center py-8">
                                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-sm text-gray-500">Loading initial projects...</span>
                            </div>
                        )}

                        {!(isLoading || isFetching) && projects?.length === 0 && (
                            <div className="flex items-center justify-center py-8 text-sm text-gray-500 italic">
                                No projects found in this category
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
});

ProjectGroup.displayName = "ProjectGroup";

export default ProjectGroup;
