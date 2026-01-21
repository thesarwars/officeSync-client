
"use client";
import React, { useState, useMemo } from "react";
import { LuPlus } from "react-icons/lu";
import CreateProjectDrawer from "../allProjects/CreateProjectDrawer";

import AssignedToolbar from "./AssignedToolbar";
import ProjectsTable, { TableProject } from "../commonComponent/ProjectsTableLists";
import TasksTable from "../commonComponent/TasksTableLists";
import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
import CreateTaskModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";
import { useGetMyProjectsQuery, useGetMyTasksQuery } from "@/lib/api/myApi";
import { useGetProjectStatusesQuery, useGetTaskStatusesQuery } from "@/lib/api/settingsApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import Pagination from "@/components/shared/Pagination/Pagination";
import { Project, GroupedProject } from "@/types/projects/Projects";
import { Task } from "@/types/tasks/Tasks";

const AssignedComponent = () => {
    const [activeView, setActiveView] = useState<"projects" | "tasks">("projects");
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

    // Filter and Sort State
    const [statusFilter, setStatusFilter] = useState<string>("All");
    const [sortBy, setSortBy] = useState<string>("");
    const [page, setPage] = useState(1);
    const itemsPerPage = activeView === "projects" ? 10 : 8;

    // Data Fetching
    const { data: projects, isLoading: projectsLoading } = useGetMyProjectsQuery({}, { skip: activeView !== "projects" });
    const { data: tasks, isLoading: tasksLoading } = useGetMyTasksQuery({}, { skip: activeView !== "tasks" });
    const { data: projectStatusesData } = useGetProjectStatusesQuery({});
    const { data: taskStatusesData } = useGetTaskStatusesQuery({});

    const projectStatuses = useMemo(() => projectStatusesData?.data || [], [projectStatusesData]);
    const taskStatuses = useMemo(() => taskStatusesData?.data || [], [taskStatusesData]);

    const handleViewChange = (view: "projects" | "tasks") => {
        setActiveView(view);
        setPage(1);
        setStatusFilter("All");
        setSortBy("");
    };

    // Projects Processing Logic
    const processedProjects = useMemo(() => {
        if (!projects) return [];
        let filtered = [...projects];

        if (statusFilter !== "All") {
            filtered = filtered.filter((p: Project) => p.status?.name === statusFilter);
        }

        filtered.sort((a: Project, b: Project) => {
            const priorityOrder: { [key: string]: number } = { high: 3, medium: 2, low: 1 };
            
            if (sortBy === "New to Old" || sortBy === "All") {
                return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
            }
            if (sortBy === "Old to New") {
                return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
            }
            if (sortBy === "High") {
                return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
            }
            if (sortBy === "Low") {
                return (priorityOrder[a.priority] || 0) - (priorityOrder[b.priority] || 0);
            }
            if (sortBy === "Medium") {
                const mediumOrder: { [key: string]: number } = { medium: 3, high: 2, low: 1 };
                return (mediumOrder[b.priority] || 0) - (mediumOrder[a.priority] || 0);
            }
            return 0;
        });

        return filtered;
    }, [projects, statusFilter, sortBy]);

    // Tasks Processing Logic
    const processedTasks = useMemo(() => {
        if (!tasks) return [];
        let filtered = [...tasks];

        if (statusFilter !== "All") {
            filtered = filtered.filter((t: Task) => t.status?.name === statusFilter);
        }

        filtered.sort((a: Task, b: Task) => {
            const priorityOrder: { [key: string]: number } = { high: 3, medium: 2, low: 1 };
            
            if (sortBy === "New to Old" || sortBy === "All") {
                return new Date(b.startDate || 0).getTime() - new Date(a.startDate || 0).getTime();
            }
            if (sortBy === "Old to New") {
                return new Date(a.startDate || 0).getTime() - new Date(b.startDate || 0).getTime();
            }
            if (sortBy === "High") {
                return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
            }
            if (sortBy === "Low") {
                return (priorityOrder[a.priority] || 0) - (priorityOrder[b.priority] || 0);
            }
            if (sortBy === "Medium") {
                const mediumOrder: { [key: string]: number } = { medium: 3, high: 2, low: 1 };
                return (mediumOrder[b.priority] || 0) - (mediumOrder[a.priority] || 0);
            }
            return 0;
        });

        return filtered;
    }, [tasks, statusFilter, sortBy]);

    // Pagination Logic
    const paginatedProjects = useMemo(() => {
        const start = (page - 1) * itemsPerPage;
        return processedProjects.slice(start, start + itemsPerPage);
    }, [processedProjects, page, itemsPerPage]);

    const paginatedTasks = useMemo(() => {
        const start = (page - 1) * itemsPerPage;
        return processedTasks.slice(start, start + itemsPerPage);
    }, [processedTasks, page, itemsPerPage]);

    const totalPages = Math.ceil(
        (activeView === "projects" ? processedProjects.length : processedTasks.length) / itemsPerPage
    );

    // Grouping helper for projects (ProjectTable expects grouped data)
    const groupedProjects = useMemo((): (Omit<GroupedProject, "projects"> & { projects: TableProject[]; })[] => {
        const groupedMap = paginatedProjects.reduce((acc, project) => {
            const statusName = project.status?.name || "Unknown";
            if (!acc[statusName]) {
                acc[statusName] = {
                    status: statusName,
                    statusId: project.status?.id || statusName,
                    statusColor: project.status?.color || "#94a3b8",
                    projects: [],
                };
            }
            acc[statusName].projects.push(project as TableProject);
            return acc;
        }, {} as Record<string, Omit<GroupedProject, "projects"> & { projects: TableProject[]; }>);

        return Object.values(groupedMap);
    }, [paginatedProjects]);

    const handleCreateProject = () => setIsDrawerOpen(true);
    const handleCreateTask = () => setIsTaskModalOpen(true);
    const handleCloseDrawer = () => setIsDrawerOpen(false);
    const handleCloseTaskModal = () => setIsTaskModalOpen(false);

    const isLoading = projectsLoading || tasksLoading;

    return (
        <div>
            {/* Header Section - Responsive */}
            <div className="flex flex-row items-start sm:items-center justify-between gap-3 mb-6 pt-16 md:pt-0">
                <h1 className="text-xl font-medium text-gray-950">Assigned to me</h1>
                <div>
                    <button
                        onClick={activeView === "projects" ? handleCreateProject : handleCreateTask}
                        className="px-3 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                    >
                        <LuPlus className="w-5 h-5" />
                        <span className="hidden sm:inline">{activeView === "projects" ? "New Project" : "New Task"}</span>
                    </button>
                </div>
            </div>

            <AssignedToolbar 
                activeView={activeView} 
                onViewChange={handleViewChange} 
                onStatusFilterChange={(status) => { setStatusFilter(status); setPage(1); }}
                currentStatusFilter={statusFilter}
                onSortChange={(sort) => { setSortBy(sort); setPage(1); }}
                currentSort={sortBy}
                statuses={activeView === "projects" ? projectStatuses : taskStatuses}
            />

            {isLoading ? (
                <LoadingSpinner className="h-[400px]" />
            ) : (activeView === "projects" && processedProjects?.length === 0) || (activeView === "tasks" && processedTasks?.length === 0) ? (
                <div className="flex flex-col items-center justify-center h-[400px] text-gray-500 bg-white rounded-lg">
                    <p>No {activeView} found matching your criteria.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {activeView === "projects" ? (
                        <div className="bg-white rounded-lg w-full h-full overflow-x-auto py-4">
                            <div className="min-w-[850px]">
                                <ProjectsTable data={groupedProjects} hideActions={true} hideTasks={true} />
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg w-full h-full overflow-x-auto py-4">
                            <div className="min-w-[850px]">
                                <TasksTable data={paginatedTasks} hideActions={true} />
                            </div>
                        </div>
                    )}

                    <Pagination
                        currentPage={page}
                        totalPages={totalPages}
                        totalItems={activeView === "projects" ? processedProjects?.length : processedTasks?.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setPage}
                        itemName={activeView}
                    />
                </div>
            )}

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