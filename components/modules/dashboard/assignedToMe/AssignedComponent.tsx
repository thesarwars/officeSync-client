
"use client";
import React, { useState, useMemo } from "react";
// import { LuPlus } from "react-icons/lu";
import CreateProjectDrawer from "../allProjects/CreateProjectDrawer";

import AssignedToolbar from "./AssignedToolbar";
import ProjectsTable from "../commonComponent/ProjectsTableLists";
import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
import CreateTaskModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";
import { useGetProjectStatusesQuery, useGetTaskStatusesQuery } from "@/lib/api/settingsApi";
import { ProjectStatus } from "@/types/projects/Projects";
import { TaskStatus } from "@/types/tasks/Tasks";
import TasksTableLists from "../commonComponent/TasksTableLists";

const AssignedComponent = () => {
    const [activeView, setActiveView] = useState<"projects" | "tasks">("projects");
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

    // Filter and Sort State
    const [statusFilter, setStatusFilter] = useState<string>("All");
    const [priorityFilter, setPriorityFilter] = useState<string>("All");
    const [projectFilter, setProjectFilter] = useState<string>("All");
    const [sortBy, setSortBy] = useState<string>("New to Old");


    const { data: projectStatusesData, isFetching: isFetchingProjectStatuses } = useGetProjectStatusesQuery(undefined);
    const { data: taskStatusesData, isFetching: isFetchingTaskStatuses } = useGetTaskStatusesQuery(undefined);

    const isFetchingStatuses = activeView === "projects" ? isFetchingProjectStatuses : isFetchingTaskStatuses;

    const projectStatuses: ProjectStatus[] = useMemo(() => projectStatusesData?.data || [], [projectStatusesData]);
    const taskStatuses: TaskStatus[] = useMemo(() => taskStatusesData?.data || [], [taskStatusesData]);

    const handleViewChange = (view: "projects" | "tasks") => {
        setActiveView(view);
        setStatusFilter("All");
        setPriorityFilter("All");
        setProjectFilter("All");
        setSortBy("New to Old");
    };

    // Filter statuses based on selected filter
    const filteredStatuses = useMemo(() => {
        const statuses = activeView === "projects" ? projectStatuses : taskStatuses;
        if (statusFilter === "All") return statuses;
        return (statuses as (ProjectStatus | TaskStatus)[]).filter(s => s.name === statusFilter);
    }, [activeView, projectStatuses, taskStatuses, statusFilter]);

    // Map UI sort options to API parameters
    const apiSort = useMemo(() => {
        const mapping: Record<string, { sortBy?: string; sortOrder?: string }> = {
            "New to Old": { sortBy: activeView === "projects" ? "createdAt" : "startDate", sortOrder: "desc" },
            "Old to New": { sortBy: activeView === "projects" ? "createdAt" : "startDate", sortOrder: "asc" },
            "Name (A-Z)": { sortBy: "name", sortOrder: "asc" },
            "Name (Z-A)": { sortBy: "name", sortOrder: "desc" },
        };
        return mapping[sortBy] || { sortBy: "createdAt", sortOrder: "desc" };
    }, [sortBy, activeView]);

    // const handleCreateProject = () => setIsDrawerOpen(true);
    // const handleCreateTask = () => setIsTaskModalOpen(true);
    const handleCloseDrawer = () => setIsDrawerOpen(false);
    const handleCloseTaskModal = () => setIsTaskModalOpen(false);


    return (
        <div>
            {/* Header Section - Responsive */}
            <div className="flex flex-row items-start sm:items-center justify-between gap-3 mb-6 pt-16 md:pt-0">
                <h1 className="text-xl font-medium text-gray-950">Assigned to me</h1>
                {/* <div>
                    <button
                        onClick={activeView === "projects" ? handleCreateProject : handleCreateTask}
                        className="px-3 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                    >
                        <LuPlus className="w-5 h-5" />
                        <span className="hidden sm:inline">{activeView === "projects" ? "New Project" : "New Task"}</span>
                    </button>
                </div> */}
            </div>

            <AssignedToolbar 
                activeView={activeView} 
                onViewChange={handleViewChange} 
                onStatusFilterChange={setStatusFilter}
                currentStatusFilter={statusFilter}
                onPriorityFilterChange={setPriorityFilter}
                currentPriorityFilter={priorityFilter}
                onSortChange={setSortBy}
                currentSort={sortBy}
                statuses={activeView === "projects" ? projectStatuses : taskStatuses}
                currentProject={projectFilter}
                onProjectChange={setProjectFilter}
            />

            <div className="space-y-4">
                {activeView === "projects" ? (
                    <div className="bg-white rounded-lg w-full h-full overflow-x-auto py-4">
                        <div className="min-w-[850px]">
                            <ProjectsTable 
                                statuses={filteredStatuses as ProjectStatus[]} 
                                isMyView={true} 
                                hideActions={true} 
                                hideTasks={true} 
                                sortBy={apiSort.sortBy}
                                sortOrder={apiSort.sortOrder}
                                priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
                                isLoading={isFetchingStatuses && filteredStatuses?.length === 0}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg w-full h-full overflow-x-auto py-4">
                        <div className="min-w-[850px]">
                            <TasksTableLists
                                statuses={filteredStatuses as TaskStatus[]} 
                                isMyView={true} 
                                hideActions={true} 
                                sortBy={apiSort.sortBy}
                                sortOrder={apiSort.sortOrder}
                                priorityFilter={priorityFilter !== "All" ? priorityFilter : undefined}
                                projectId={projectFilter !== "All" ? projectFilter : undefined}
                                isLoading={isFetchingStatuses && filteredStatuses?.length === 0}
                            />
                        </div>
                    </div>
                )}
            </div>

            <CreateProjectDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />

            <div className="block md:hidden">
                <CreateTaskDrawer isOpen={isTaskModalOpen} onClose={handleCloseTaskModal} />
            </div>

            <div className="hidden md:block">
                <CreateTaskModal isOpen={isTaskModalOpen} onClose={handleCloseTaskModal} />
            </div>
        </div>
    );
};

export default AssignedComponent;