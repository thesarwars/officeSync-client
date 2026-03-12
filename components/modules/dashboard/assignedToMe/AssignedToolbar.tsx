/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useCallback, useMemo } from "react";
import AllProjectSVGComponent from "@/public/assets/dashboard-svg/AllProjects";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import ToolbarFilterDropdown from "@/components/shared/ToolbarFilterDropdown";
import ToolbarSortDropdown from "@/components/shared/ToolbarSortDropdown";
import useDebounce from "@/hooks/useDebounce";
import { useGetAllProjectsQuery, useGetProjectByIdQuery } from "@/lib/api/projectsApi";
import { Project } from "@/types/projects/Projects";

interface AssignedToolbarProps {
    activeView: "projects" | "tasks";
    onViewChange: (view: "projects" | "tasks") => void;
    onStatusFilterChange: (status: string) => void;
    currentStatusFilter: string;
    onPriorityFilterChange: (priority: string) => void;
    currentPriorityFilter: string;
    onSortChange: (sort: string) => void;
    currentSort: string;
    statuses: any[];
    currentProject?: string;
    onProjectChange?: (projectId: string) => void;
}

const AssignedToolbar: React.FC<AssignedToolbarProps> = ({
    activeView,
    onViewChange,
    onStatusFilterChange,
    currentStatusFilter,
    onPriorityFilterChange,
    currentPriorityFilter,
    onSortChange,
    currentSort,
    statuses,
    currentProject = "All",
    onProjectChange,
}) => {
    const sortOptions = ["New to Old", "Old to New", "Name (A-Z)", "Name (Z-A)"];

    // Projects pagination and search state
    const [projectSearch, setProjectSearch] = useState("");
    const [projectPage, setProjectPage] = useState(1);
    const debouncedProjectSearch = useDebounce(projectSearch, 600);

    const { data: projectsResponse, isFetching: isProjectsFetching } = useGetAllProjectsQuery({
        search: debouncedProjectSearch,
        page: projectPage,
        limit: 20
    }, {
        skip: activeView !== "tasks"
    });

    const [accumulatedProjects, setAccumulatedProjects] = useState<Project[]>([]);
    const [hasMoreProjects, setHasMoreProjects] = useState(true);

    // --- Previous State Trackers for render-phase sync ---
    const [prevProjectsResponse, setPrevProjectsResponse] = useState<Project[] | { data: Project[] } | null>(null);
    const [prevProjectPage, setPrevProjectPage] = useState(1);

    if (projectsResponse !== prevProjectsResponse || projectPage !== prevProjectPage) {
        setPrevProjectsResponse(projectsResponse);
        setPrevProjectPage(projectPage);

        if (projectsResponse) {
            const newItems = Array.isArray(projectsResponse.data) ? projectsResponse.data :
                (Array.isArray(projectsResponse) ? projectsResponse : []);

            setHasMoreProjects(newItems.length >= 20);
            setAccumulatedProjects(prev => {
                if (projectPage === 1) return newItems;
                const existingIds = new Set(prev.map(p => p.id));
                const filteredNew = newItems.filter((p: Project) => !existingIds.has(p.id));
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
            setProjectPage(prev => prev + 1);
        }
    }, [hasMoreProjects, isProjectsFetching]);

    // Fetch selected project details if it's not in the current list
    const { data: selectedProjectDetails } = useGetProjectByIdQuery(
        currentProject && currentProject !== "All" ? currentProject : "",
        { skip: !currentProject || currentProject === "All" || activeView !== "tasks" }
    );

    const isWaitingForDebounce = projectSearch !== debouncedProjectSearch;

    const projectsMetadata = useMemo(() => ({
        items: accumulatedProjects,
        hasMore: hasMoreProjects,
        isFetching: isProjectsFetching || isWaitingForDebounce,
        handleSearch: handleProjectSearch,
        handleLoadMore: handleLoadMoreProjects,
        searchQuery: projectSearch,
        selectedProject: selectedProjectDetails?.data || selectedProjectDetails
    }), [accumulatedProjects, hasMoreProjects, isProjectsFetching, isWaitingForDebounce, handleProjectSearch, handleLoadMoreProjects, projectSearch, selectedProjectDetails]);

    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
            {/* Left Side - Tabs */}
            <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto w-full sm:w-auto">
                <button
                    onClick={() => onViewChange("projects")}
                    className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${activeView === "projects"
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-gray-600 hover:text-gray-900"
                        }`}
                >
                    <AllProjectSVGComponent
                        color={activeView === "projects" ? "#2563EB" : "#71717A"}
                    />
                    <span>Projects</span>
                </button>
                <button
                    onClick={() => onViewChange("tasks")}
                    className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${activeView === "tasks"
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-gray-600 hover:text-gray-900"
                        }`}
                >
                    <TasksSVGComponent
                        color={activeView === "tasks" ? "#2563EB" : "#71717A"}
                    />
                    <span>Tasks</span>
                </button>
            </div>

            {/* Right Side - Filter and Sort */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
                <ToolbarFilterDropdown
                    currentStatus={currentStatusFilter}
                    onStatusChange={onStatusFilterChange}
                    currentPriority={currentPriorityFilter}
                    onPriorityChange={onPriorityFilterChange}
                    statuses={statuses}
                    label="Filter"
                    isTask={activeView === "tasks"}
                    currentProject={currentProject}
                    onProjectChange={onProjectChange}
                    projects={projectsMetadata}
                />

                <ToolbarSortDropdown
                    currentSort={currentSort}
                    onSortChange={onSortChange}
                    options={sortOptions}
                />
            </div>
        </div>
    );
};

export default AssignedToolbar;
