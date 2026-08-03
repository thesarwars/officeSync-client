"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import ProjectDetailsSection from "./ProjectDetailsSection";
import ResourcesSection from "../../commonComponent/ResourcesSection";
import AssigneesSection from "../../commonComponent/AssigneesSection";
import GuestsSection from "./Guests/GuestsSection";
import ProjectActivityLogs from "../ProjectActivityLogs";
import { Project } from "@/types/projects/Projects";
import EmailSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Email";
import { LuChartGantt } from "react-icons/lu";
import { BsGrid } from "react-icons/bs";
import Link from "next/link";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
import NoteSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Note";

// Lazy-loaded components
const NewEmailModal = dynamic(() => import("../../commonComponent/NewEmailModal/NewEmailModal"));
const AddNoteModal = dynamic(() => import("../../commonComponent/AddNoteModal/AddNoteModal"));
const CreateTaskWithAllFieldsModal = dynamic(() => import("@/components/shared/TaskModal/CreateTaskWithAllFieldsModal"));
const CreateTaskDrawer = dynamic(() => import("@/components/shared/TaskModal/CreateTaskDrawerWithAllFields"));

interface RightSideProjectDetailsProps {
  project: Project;
}

const RightSideProjectDetails = ({ project }: RightSideProjectDetailsProps) => {
 
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm h-full overflow-auto scrollbar-thin">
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
              </span>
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
              href={`/tasks/grid?projectId=${project?.id}`}
              className="flex flex-col items-center gap-2 p-3 hover:bg-gray-50 rounded-lg"
            >
              <span className="p-2 hover:bg-gray-100 rounded-full border border-gray-200">
                <BsGrid className="w-[18px] h-[18px] text-gray-600" />
              </span>
              <span className="text-sm text-gray-900">Grid</span>
            </Link>
            <Link
              href={`/projects/gantt?projectId=${project?.id}`}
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
          <ProjectDetailsSection project={project} />
          <ResourcesSection 
            source="project"
            projectId={project?.id}
          />
          <AssigneesSection assignees={project?.assignees || []} />
          <GuestsSection projectId={project?.id} />
          <ProjectActivityLogs key={project?.id} />
        </div>
      </div>

      {/* Modals */}
      {isEmailModalOpen && (
        <NewEmailModal
          key={project?.id}
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          entityType="project"
          entityId={project?.id}
          initialProject={project}
        />
      )}

      {isNoteModalOpen && (
        <AddNoteModal
          isOpen={isNoteModalOpen}
          onClose={() => setIsNoteModalOpen(false)}
          noteType="project"
          entityId={project?.id}
        />
      )}

      <div className="md:hidden">
        {isTaskModalOpen && (
          <CreateTaskDrawer
            isOpen={isTaskModalOpen}
            onClose={() => setIsTaskModalOpen(false)}
            projectId={project?.id}
          />
        )}
      </div>
      <div className="hidden md:block">
        {isTaskModalOpen && (
          <CreateTaskWithAllFieldsModal
            isOpen={isTaskModalOpen}
            onClose={() => setIsTaskModalOpen(false)}
            projectId={project?.id}
          />
        )}
      </div>
    </>
  );
};

export default RightSideProjectDetails;
