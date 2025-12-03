"use client";
import { useState } from "react";
import { LuPlus } from "react-icons/lu";
import CreateProjectDrawer from "../allProjects/CreateProjectDrawer";
import CreateTaskModal from "../allTasks/CreateTaskModal";
import AssignedToolbar from "./AssignedToolbar";
import ProjectsTable from "../shared/ProjectsTable";
import TasksTable from "../shared/TasksTable";
import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/project-1.png";
import project2 from "@/public/assets/dashboard-svg/ProjectsIcon/project-2.png";
import project3 from "@/public/assets/dashboard-svg/ProjectsIcon/project-3.png";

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
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-xl font-medium text-gray-950">Assigned to me</h1>
                <button
                    onClick={activeView === "projects" ? handleCreateProject : handleCreateTask}
                    className="px-3 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                    <LuPlus className="w-5 h-5" />
                    <span>{activeView === "projects" ? "New Project" : "New Task"}</span>
                </button>
            </div>

            <AssignedToolbar activeView={activeView} onViewChange={setActiveView} />

            {/* Conditional rendering based on active view */}
            {activeView === "projects" ? (
                <div className="bg-white rounded-lg xl:w-full w-[850px] overflow-auto h-full py-4">
                    <ProjectsTable data={demoProjectsData} />
                </div>
            ) : (
                <div className="bg-white rounded-lg w-full h-full ">
                    <TasksTable data={demoTaskData} />
                </div>
            )}

            <CreateProjectDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
            <CreateTaskModal isOpen={isTaskModalOpen} onClose={handleCloseTaskModal} />
        </div>
    );
};

export default AssignedComponent;