"use client";
import React, { useState } from "react";
import CreateTaskWithAllFieldsModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";
import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
import EmailSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Email";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
// import EventCalendarSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/EventCalendar";
import NoteSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Note";
import ProjectDetailsSection from "./ProjectDetailsSection";
import ResourcesSection from "../../commonComponent/ResourcesSection";
import AssigneesSection from "../../commonComponent/AssigneesSection";

import AddNoteModal from "../../commonComponent/AddNoteModal/AddNoteModal";
import { Project } from "@/types/projects/Projects";
import NewEmailModal from "../../commonComponent/NewEmailModal/NewEmailModal";
import ProjectActivityLogs from "../ProjectActivityLogs";

interface RightSideProjectDetailsProps {
  project: Project;
}

const RightSideProjectDetails: React.FC<RightSideProjectDetailsProps> = ({ project }) => {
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
          <ProjectActivityLogs />
        </div>
      </div>

      <NewEmailModal
        key={project?.id}
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        entityType="project"
        entityId={project?.id}
      />

      <AddNoteModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        noteType="project"
        entityId={project?.id}
      />

      <div className="md:hidden">
        <CreateTaskDrawer
          isOpen={isTaskModalOpen}
          onClose={() => setIsTaskModalOpen(false)}
          projectId={project?.id}
        />
      </div>
      <div className="hidden md:block">
        <CreateTaskWithAllFieldsModal
          isOpen={isTaskModalOpen}
          onClose={() => setIsTaskModalOpen(false)}
          projectId={project?.id}
        />
      </div>
    </>
  );
};

export default RightSideProjectDetails;
