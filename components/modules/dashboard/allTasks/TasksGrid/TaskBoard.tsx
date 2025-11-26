"use client";
import React, { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
} from "@dnd-kit/core";
import TaskColumn from "./TaskColumn";
import TaskCard from "./TaskCard";

export interface Status {
  id: number;
  name: string;
  color: string;
  order: number;
}

export interface Task {
  id: string;
  taskName: string;
  taskOrigin: {
    mainTask: string;
    parentTask: string;
  };
  projectIcon: string;
  projectName: string;
  tasks: number;
  fromDate: string;
  toDate: string;
  status: string;
  member: string;
}

const initialStatuses: Status[] = [
  { id: 1, name: "Brainstorm", color: "bg-purple-500", order: 1 },
  { id: 2, name: "To-do", color: "bg-lime-500", order: 2 },
  { id: 3, name: "In Progress", color: "bg-yellow-500", order: 3 },
  { id: 4, name: "In-check", color: "bg-fuchsia-500", order: 4 },
  { id: 5, name: "Done", color: "bg-green-500", order: 5 },
  { id: 6, name: "On-hold", color: "bg-red-500", order: 6 },
];

const demoTasks: Task[] = [
  {
    id: "1",
    taskName: "2nd task created",
    taskOrigin: {
      mainTask: "TEA-7",
      parentTask: "1st task created",
    },
    projectIcon:
      "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    projectName: "Project1",
    tasks: 3,
    fromDate: "2024-01-15",
    toDate: "2024-03-20",
    status: "Brainstorm",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
  {
    id: "2",
    taskName: "Design UI for Dashboard",
    taskOrigin: {
      mainTask: "TEA-12",
      parentTask: "Initial planning",
    },
    projectIcon:
      "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    projectName: "Project2",
    tasks: 5,
    fromDate: "2024-02-01",
    toDate: "2024-04-15",
    status: "Brainstorm",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
  {
    id: "3",
    taskName: "Fix login API bug",
    taskOrigin: {
      mainTask: "TEA-15",
      parentTask: "Backend fixes",
    },
    projectIcon:
      "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    projectName: "Project3",
    tasks: 2,
    fromDate: "2024-01-20",
    toDate: "2024-02-28",
    status: "Brainstorm",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
  {
    id: "4",
    taskName: "Implement analytics module",
    taskOrigin: {
      mainTask: "TEA-20",
      parentTask: "System architecture",
    },
    projectIcon:
      "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    projectName: "Project4",
    tasks: 4,
    fromDate: "2024-01-10",
    toDate: "2024-03-15",
    status: "Brainstorm",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
  {
    id: "5",
    taskName: "Create notifications system",
    taskOrigin: {
      mainTask: "TEA-23",
      parentTask: "Core features",
    },
    projectIcon:
      "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    projectName: "Project5",
    tasks: 6,
    fromDate: "2024-02-10",
    toDate: "2024-05-20",
    status: "To-do",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
  {
    id: "6",
    taskName: "API integration with CRM",
    taskOrigin: {
      mainTask: "TEA-30",
      parentTask: "Integrations",
    },
    projectIcon:
      "/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png",
    projectName: "Project6",
    tasks: 3,
    fromDate: "2024-01-25",
    toDate: "2024-03-10",
    status: "In Progress",
    member: "/assets/dashboard-svg/TasksIcon/member1.png",
  },
];

const TaskBoard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(demoTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((p) => p.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as string;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );

    setActiveTask(null);
  };

  const getTaskByStatus = (status: string) => {
    return tasks.filter((task) => task.status === status);
  };
  const getBorderColor = (color: string) => {
    const colorMap: { [key: string]: string } = {
      "bg-purple-500": "border-t-purple-500",
      "bg-lime-500": "border-t-lime-500",
      "bg-yellow-500": "border-t-yellow-500",
      "bg-fuchsia-500": "border-t-fuchsia-500",
      "bg-green-500": "border-t-green-500",
      "bg-red-500": "border-t-red-500",
    };
    return colorMap[color] || "border-t-gray-500";
  };

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 ">
        {initialStatuses.map((status) => (
          <TaskColumn
            key={status.id}
            status={status}
            tasks={getTaskByStatus(status.name)}
            borderColor={getBorderColor(status.color)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
};

export default TaskBoard;
