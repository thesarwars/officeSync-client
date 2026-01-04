"use client";
import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import CreateProjectDrawer from "../allProjects/CreateProjectDrawer";

import AssignedToolbar from "./AssignedToolbar";
import ProjectsTable from "../commonComponent/ProjectsTableLists";
import TasksTable from "../commonComponent/TasksTableLists";
import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
import CreateTaskModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";

// Demo data for projects (will be replaced with API call)
const demoProjectsData = [
    {
        status: "Brainstorm",
        statusId: "brainstorm-id",
        statusColor: "bg-purple-500",
        statusBgColor: "bg-purple-50",
        projects: [
            {
                id: "1",
                identifier: "PROJ-1",
                icon: "Briefcase",
                name: "Project name 1",
                team: {
                    id: "team1",
                    name: "TEM1",
                    identifier: "T1",
                },
                priority: "medium",
                leads: 0,
                members: 0,
                startDate: "2024-06-25",
                endDate: "2024-06-25",
                createdAt: "2024-06-25",
                status: {
                    id: "s1",
                    name: "Brainstorm",
                    color: "#A855F7",
                    order: 1,
                },
            },
        ],
    },
    {
        status: "To-do",
        statusId: "todo-id",
        statusColor: "bg-green-500",
        statusBgColor: "bg-green-50",
        projects: [
            {
                id: "2",
                identifier: "PROJ-2",
                icon: "Layers",
                name: "Project name 2",
                team: {
                    id: "team1",
                    name: "TEM1",
                    identifier: "T1",
                },
                priority: "high",
                leads: 0,
                members: 0,
                startDate: "2024-06-25",
                endDate: "2024-06-25",
                createdAt: "2024-06-25",
                status: {
                    id: "s2",
                    name: "To-do",
                    color: "#22C55E",
                    order: 2,
                },
            },
        ],
    },
    {
        status: "On-hold",
        statusId: "on-hold-id",
        statusColor: "bg-red-500",
        statusBgColor: "bg-red-50",
        projects: [
            {
                id: "3",
                identifier: "PROJ-3",
                icon: "AlertCircle",
                name: "Project name 3",
                team: {
                    id: "team1",
                    name: "TEM1",
                    identifier: "T1",
                },
                priority: "low",
                leads: 0,
                members: 0,
                startDate: "2024-06-25",
                endDate: "2024-06-25",
                createdAt: "2024-06-25",
                status: {
                    id: "s3",
                    name: "On-hold",
                    color: "#EF4444",
                    order: 3,
                },
            },
        ],
    },
];

// Demo data for tasks (will be replaced with API call)
const demoTaskData = [
    {
        id: "1",
        taskIdentifier: "TSK-1",
        name: "1st task created",
        project: {
            id: "proj2",
            name: "Project 2",
            identifier: "P2",
            icon: "Briefcase",
        },
        priority: "medium",
        startDate: "2024-01-15",
        endDate: "2024-03-20",
        status: {
            id: "t1",
            name: "To-do",
            color: "#A3E635",
            order: 1,
        },
        parentTaskIdentifier: "",
        assignees: [
            {
                id: "m1",
                displayName: "Member 1",
                email: "m1@example.com",
                avatarUrl: null,
                role: "Member",
            },
        ],
    },
    {
        id: "2",
        taskIdentifier: "TSK-2",
        name: "2nd task created",
        project: {
            id: "proj2",
            name: "Project 2",
            identifier: "P2",
            icon: "Briefcase",
        },
        priority: "high",
        startDate: "2024-01-15",
        endDate: "2024-03-20",
        status: {
            id: "t1",
            name: "To-do",
            color: "#A3E635",
            order: 1,
        },
        parentTaskIdentifier: "1st task created",
        assignees: [
            {
                id: "m1",
                displayName: "Member 1",
                email: "m1@example.com",
                avatarUrl: null,
                role: "Member",
            },
        ],
    },
    {
        id: "3",
        taskIdentifier: "TSK-3",
        name: "3rd task created",
        project: {
            id: "proj2",
            name: "Project 2",
            identifier: "P2",
            icon: "Briefcase",
        },
        priority: "low",
        startDate: "2024-01-15",
        endDate: "2024-07-30",
        status: {
            id: "t2",
            name: "Brainstorm",
            color: "#C084FC",
            order: 2,
        },
        parentTaskIdentifier: "",
        assignees: [
            {
                id: "m1",
                displayName: "Member 1",
                email: "m1@example.com",
                avatarUrl: null,
                role: "Member",
            },
        ],
    },
];

const AssignedComponent = () => {
    const [activeView, setActiveView] = useState<"projects" | "tasks">("projects");
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

    const handleCreateProject = () => {
        setIsDrawerOpen(true);
    };

    const handleCreateTask = () => {
        setIsTaskModalOpen(true);
    };

    const handleCloseDrawer = () => {
        setIsDrawerOpen(false);
    };

    const handleCloseTaskModal = () => {
        setIsTaskModalOpen(false);
    };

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

            <AssignedToolbar activeView={activeView} onViewChange={setActiveView} />

            {/* Conditional rendering based on active view - Horizontal Scroll Only */}
            {activeView === "projects" ? (
                <div className="bg-white rounded-lg w-full h-screen overflow-x-auto py-4">
                    <div className="min-w-[850px]">
                        <ProjectsTable data={demoProjectsData} />
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-lg w-full h-screen overflow-x-auto">
                    <div className="min-w-[850px]">
                        <TasksTable data={demoTaskData} />
                    </div>
                </div>
            )}

            <CreateProjectDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />

            {/* Task Drawer for sm and xs screens */}
            <div className="block md:hidden">
                <CreateTaskDrawer isOpen={isTaskModalOpen} onClose={handleCloseTaskModal} />
            </div>

            {/* Task Modal for md and lg screens */}
            <div className="hidden md:block">
                <CreateTaskModal isOpen={isTaskModalOpen} onClose={handleCloseTaskModal} />
            </div>
        </div>
    );
};

export default AssignedComponent;