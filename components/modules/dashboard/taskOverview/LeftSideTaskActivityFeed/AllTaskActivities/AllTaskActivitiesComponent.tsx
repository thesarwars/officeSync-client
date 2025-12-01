/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Subtask } from "@/types/subtask/Subtask";
import { useState } from "react";
import project2 from "@/public/assets/dashboard-svg/ProjectsIcon/project-2.png";

import member from "@/public/assets/dashboard-svg/TasksIcon/member1.png";

import SubtaskSection from "./SubtaskSection";
import CreateSubtaskForm from "./CreateSubtaskForm";
import ActivityTaskHeader from "./ActivityTaskHeader";
const AllTaskActivitiesComponent = () => {
  const [isSubtaskOpen, setIsSubtaskOpen] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const subtasks: Subtask[] = [
    {
      id: 1,
      title: "3rd task created",
      status: "#fbbf24",
      label: "Bug",
      projectIcon: project2,
      projectName: "Project 2",
      endDate: "Tomorrow",
      createdAt: "Jun 25",
      assignee: member,
    },
    {
      id: 2,
      title: "2nd task created",
      status: "#a3e634",
      label: "Bug",
      projectIcon: project2,
      projectName: "Project 2",
      endDate: "",
      createdAt: "Jun 25",
      assignee: null,
    },
    {
      id: 3,
      title: "1st task created",
      status: "#a3e634",
      label: "",
      projectIcon: project2,
      projectName: "Project 2",
      endDate: "",
      createdAt: "Jun 25",
      assignee: null,
    },
  ];

  const handleUpdateCurrentTask = (data: {
    summary: string;
    files: File[];
  }) => {
    console.log("Update Current Task:", data);
  };

  const handleCreateSubtask = (data: any) => {
    console.log("Create New Subtask:", data);
  };

  return (
    <div className="flex flex-col h-full w-full bg-white lg:w-[800px]  2xl:w-full overflow-x-auto">
      <ActivityTaskHeader
        onNewSubtask={() => setShowCreateForm(true)}
        onUpdateTask={handleUpdateCurrentTask}
      />

      {showCreateForm && (
        <CreateSubtaskForm
          onSubmit={handleCreateSubtask}
          onClose={() => setShowCreateForm(false)}
        />
      )}

      <div>
        <SubtaskSection
          isOpen={isSubtaskOpen}
          onToggle={() => setIsSubtaskOpen(!isSubtaskOpen)}
          onNewSubtask={() => setShowCreateForm(true)}
          subtasks={subtasks}
        />
      </div>
    </div>
  );
};

export default AllTaskActivitiesComponent;
