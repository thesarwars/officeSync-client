/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { FaCaretDown } from "react-icons/fa6";
import ProjectRow from "./ProjectRow";
import { ProjectStatus as StatusData } from "@/types/projects/Projects";
import { useProjectStatusData } from "../../allProjects/useProjectStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

interface ProjectGroupProps {
    status: StatusData;
    sortBy?: string;
    sortOrder?: string;
    prioritySort?: string;
    expandedGroups: string[];
    toggleGroup: (status: string) => void;
    expandedProjects: string[];
    toggleProjectTasks: (projectName: string, event: React.MouseEvent) => void;
    handleProjectClick: (projectId: string, event: React.MouseEvent) => void;
    handleCreateTask: (project: { id: string; name: string; icon: string | null }, event: React.MouseEvent) => void;
    handleDeleteProject: (id: string, name: string) => void;
    formatDate: (dateString: string | undefined) => string;
    hideActions?: boolean;
    hideTasks?: boolean;
    isMyView?: boolean;
}

const ProjectGroup: React.FC<ProjectGroupProps> = ({
    status,
    sortBy,
    sortOrder,
    prioritySort,
    expandedGroups,
    toggleGroup,
    expandedProjects,
    toggleProjectTasks,
    handleProjectClick,
    handleCreateTask,
    handleDeleteProject,
    formatDate,
    hideActions,
    hideTasks,
    isMyView,
}) => {
    const isHex = status?.color?.startsWith("#");
    const isExpanded = expandedGroups.includes(status?.name);
    
    const { 
        projects: rawProjects, 
        hasMore, 
        isFetching, 
        isLoading, 
        fetchNextPage, 
        isFetchingNextPage 
    } = useProjectStatusData({
        statusId: status.id,
        limit: 12,
        sortBy,
        sortOrder,
        skip: !isExpanded,
        isMyView,
    });

    const { observerRef } = useInfiniteScroll({
        onLoadMore: fetchNextPage,
        hasMore,
        isLoading: isFetching || isLoading,
    });

    // Map and Sort logic
    const projects = React.useMemo(() => {
        const items = [...rawProjects];
        
        // Local Priority Sorting Fallback
        if (prioritySort) {
            const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
            items.sort((a: any, b: any) => {
                const pA = a.priority?.toLowerCase() || "";
                const pB = b.priority?.toLowerCase() || "";
                if (prioritySort === "High") return (priorityOrder[pB] || 0) - (priorityOrder[pA] || 0);
                if (prioritySort === "Low") return (priorityOrder[pA] || 0) - (priorityOrder[pB] || 0);
                if (prioritySort === "Medium") {
                    const mediumSizedOrder: Record<string, number> = { medium: 3, high: 2, low: 1 };
                    return (mediumSizedOrder[pB] || 0) - (mediumSizedOrder[pA] || 0);
                }
                return 0;
            });
        }

        return items.map((p: any) => ({
            id: p.id,
            icon: p.icon,
            name: p.name,
            team: p.team,
            priority: p.priority || "---",
            lead: p.lead,
            assignees: p.assignees || [],
            endDate: p.endDate,
            startDate: p.startDate,
            status: p.status,
            taskCount: p.taskCount,
        }));
    }, [rawProjects, prioritySort]);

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
                <span className="text-sm font-medium text-gray-950">{status?.name}</span>
            </button>

            {/* Project Rows */}
            {isExpanded && (
                <>
                    {projects.map((project, index) => (
                        <ProjectRow
                            key={project?.id}
                            project={project as any}
                            index={index}
                            onProjectClick={handleProjectClick}
                            onToggleTasks={toggleProjectTasks}
                            isExpanded={expandedProjects.includes(project?.name)}
                            onCreateTask={handleCreateTask}
                            formatDate={formatDate}
                            onDeleteProject={handleDeleteProject}
                            hideActions={hideActions}
                            hideTasks={hideTasks}
                        />
                    ))}
                    
                    {/* Infinite Scroll Sentinel & Indicators */}
                    <div className="bg-white">
                        {/* Always render sentinel when hasMore is true to keep observer attached */}
                        {hasMore && <div key={projects.length} ref={observerRef} className="h-1" />}
                        
                        {isFetchingNextPage && (
                            <div className="flex items-center justify-center py-4">
                                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-xs text-gray-500">
                                    Loading more {status.name} projects...
                                </span>
                            </div>
                        )}

                        {!hasMore && projects.length > 0 && (
                            <div className="flex items-center justify-center py-4 text-gray-400 text-xs italic border-t border-gray-50">
                                No more projects in {status.name}
                            </div>
                        )}

                        {isLoading && projects.length === 0 && (
                            <div className="flex items-center justify-center py-8">
                                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-sm text-gray-500">Loading initial projects...</span>
                            </div>
                        )}

                        {!isLoading && projects.length === 0 && (
                            <div className="flex items-center justify-center py-8 text-sm text-gray-500 italic">
                                No projects found in this category
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default ProjectGroup;
