"use client";
import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import CreateProjectDrawer from "../allProjects/CreateProjectDrawer";

import AssignedToolbar from "./AssignedToolbar";
import ProjectsTable from "../commonComponent/ProjectsTableLists";
import TasksTable from "../commonComponent/TasksTableLists";
import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/project-1.png";
import project2 from "@/public/assets/dashboard-svg/ProjectsIcon/project-2.png";
import project3 from "@/public/assets/dashboard-svg/ProjectsIcon/project-3.png";
import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
import CreateTaskModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";

// Demo data for projects (will be replaced with API call)
const demoProjectsData = [
    {
        status: "Brainstorm",
        statusColor: "bg-purple-500",
        statusBgColor: "bg-purple-50",
        projects: [
            {
                icon: project1,
                name: "Project name 1",
                team: "TEM1",
                priority: "---",
                leads: 0,
                members: 0,
                endDate: "Jun 25",
                created: "Jun 25",
                progress: 13,
                progressColor: "bg-purple-500",
                tasks: [
                    {
                        name: "1st task created",
                        status: {
                            name: "To-do",
                            color: "bg-lime-500",
                        },
                        assigned: "member1",
                    },
                    {
                        name: "2nd task created",
                        status: {
                            name: "In Progress",
                            color: "bg-yellow-500",
                        },
                        assigned: "member2",
                    },
                ],
            },
        ],
    },
    {
        status: "To-do",
        statusColor: "bg-green-500",
        statusBgColor: "bg-green-50",
        projects: [
            {
                icon: project2,
                name: "Project name 2",
                team: "TEM1",
                priority: "---",
                leads: 0,
                members: 0,
                endDate: "Jun 25",
                created: "Jun 25",
                progress: 13,
                progressColor: "bg-green-500",
                tasks: [
                    {
                        name: "Design mockups",
                        status: {
                            name: "Done",
                            color: "bg-green-500",
                        },
                        assigned: "member1",
                    },
                    {
                        name: "API integration",
                        status: {
                            name: "In Progress",
                            color: "bg-yellow-500",
                        },
                        assigned: "member3",
                    },
                    {
                        name: "Testing phase",
                        status: {
                            name: "To-do",
                            color: "bg-lime-500",
                        },
                        assigned: "member2",
                    },
                ],
            },
        ],
    },
    {
        status: "On-hold",
        statusColor: "bg-red-500",
        statusBgColor: "bg-red-50",
        projects: [
            {
                icon: project3,
                name: "Project name 3",
                team: "TEM1",
                priority: "---",
                leads: 0,
                members: 0,
                endDate: "Jun 25",
                created: "Jun 25",
                progress: 13,
                progressColor: "bg-red-500",
                tasks: [
                    {
                        name: "Research phase",
                        status: {
                            name: "On-hold",
                            color: "bg-red-500",
                        },
                        assigned: "member1",
                    },
                ],
            },
        ],
    },
];

// Demo data for tasks (will be replaced with API call)
const demoTaskData = [
    {
        id: 1,
        name: "1st task created",
        projectName: "Project 2",
        projectIcon: "/assets/dashboard-svg/ProjectsIcon/project-2.png",
        label: "Bug",
        fromDate: "2024-01-15",
        toDate: "2024-03-20",
        status: {
            name: "To-do",
            color: "lime-400",
        },
        parentTask: "",
        member: "/assets/dashboard-svg/TasksIcon/member1.png",
    },
    {
        id: 2,
        name: "2nd task created",
        projectName: "Project 2",
        projectIcon: "/assets/dashboard-svg/ProjectsIcon/project-2.png",
        label: "Bug",
        fromDate: "2024-01-15",
        toDate: "2024-03-20",
        status: {
            name: "To-do",
            color: "lime-400",
        },
        parentTask: "1st task created",
        member: "/assets/dashboard-svg/TasksIcon/member1.png",
    },
    {
        id: 3,
        name: "3rd task created",
        projectName: "Project 2",
        projectIcon: "/assets/dashboard-svg/ProjectsIcon/project-2.png",
        label: "Bug",
        fromDate: "2024-01-15",
        toDate: "2024-07-30",
        status: {
            name: "Brainstorm",
            color: "purple-400",
        },
        parentTask: "",
        member: "/assets/dashboard-svg/TasksIcon/member1.png",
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