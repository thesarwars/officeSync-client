/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import EmailSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Email";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
// import EventCalendarSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/EventCalendar";
import NoteSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Note";
import TaskDetailsSection from "./TaskDetailsSection";
import ResourcesSection from "../../commonComponent/ResourcesSection";
import AssigneesSection from "../../commonComponent/AssigneesSection";
import TaskActivityLogs from "../TaskActivityLogs";
import { LuChartGantt } from "react-icons/lu";
import { BsGrid } from "react-icons/bs";
import Link from "next/link";
import dynamic from "next/dynamic";

// Lazy-loaded components
const NewEmailModal = dynamic(() => import("../../commonComponent/NewEmailModal/NewEmailModal"));
const AddNoteModal = dynamic(() => import("../../commonComponent/AddNoteModal/AddNoteModal"));
const CreateTaskWithAllFieldsModal = dynamic(() => import("@/components/shared/TaskModal/CreateTaskWithAllFieldsModal"));
const CreateTaskDrawer = dynamic(() => import("@/components/shared/TaskModal/CreateTaskDrawerWithAllFields"));

interface RightSideTaskDetailsProps {
  task: any;
}

const RightSideTaskDetails = ({ task }: RightSideTaskDetailsProps) => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm h-full overflow-auto">
        {/* Quick Actions */}
        <div className="lg:p-4 p-2 border-b border-gray-200">
          <div className="flex items-center lg:gap-3.5 gap-2">
            <button
              onClick={() => setIsEmailModalOpen(true)}
              className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg"
            >
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <EmailSVGComponent />
              </span>
              <span className="text-sm text-gray-900">Email</span>
            </button>
            <button 
              onClick={() => setIsTaskModalOpen(true)}
              className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg"
            >
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <TaskSVGComponent />
              </span>
              <span className="text-sm text-gray-900">Task</span>
            </button>
            {/* <button className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg">
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <EventCalendarSVGComponent />
              </span>parentTaskId
              <span className="text-sm text-gray-900">Event</span>
            </button> */}
            <button
              onClick={() => setIsNoteModalOpen(true)}
              className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg"
            >
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <NoteSVGComponent />
              </span>
              <span className="text-sm text-gray-900">Note</span>
            </button>

              <Link
              href={`/tasks/grid?parentTaskId=${task?.id}`}
              className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg"
            >
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <BsGrid className="w-[18px] h-[18px] text-gray-600" />
              </span>
              <span className="text-sm text-gray-900">Grid</span>
            </Link>
            <Link
              href={`/tasks/gantt?taskId=${task?.id}`}
              className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg"
            >
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <LuChartGantt className="w-[18px] h-[18px] text-gray-600" />
              </span>
              <span className="text-sm text-gray-900">Gantt</span>
            </Link>
          </div>
        </div>

        {/* Collapsible Sections */}
        <div className="pb-8">
          <TaskDetailsSection 
            task={task} 
          />
          <ResourcesSection 
            source="task"
            taskId={task?.id}
          />
          <AssigneesSection 
             assignees={task?.assignees || []} 
          />
          <TaskActivityLogs key={task?.id} />
        </div>
      </div>

      {/* Modals */}
      {isEmailModalOpen && (
        <NewEmailModal
          key={task?.id}
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          entityType="task"
          entityId={task?.id}
          projectId={task?.project?.id}
        initialProject={task?.project}
        initialTask={task}
      />
      )}
      {isNoteModalOpen && (
        <AddNoteModal
          isOpen={isNoteModalOpen}
          onClose={() => setIsNoteModalOpen(false)}
          noteType="task"
          entityId={task?.id}
        />
      )}

      <div className="md:hidden">
        {isTaskModalOpen && (
          <CreateTaskDrawer
            isOpen={isTaskModalOpen}
            onClose={() => setIsTaskModalOpen(false)}
            projectId={task?.project?.id}
            parentTaskId={task?.id}
          />
        )}
      </div>
      <div className="hidden md:block">
        {isTaskModalOpen && (
          <CreateTaskWithAllFieldsModal
            isOpen={isTaskModalOpen}
            onClose={() => setIsTaskModalOpen(false)}
            projectId={task?.project?.id}
            parentTaskId={task?.id}
          />
        )}
      </div>
    </>
  );
};

export default RightSideTaskDetails;
