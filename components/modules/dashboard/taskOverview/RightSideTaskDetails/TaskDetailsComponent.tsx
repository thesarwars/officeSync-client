/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef } from "react";
import Image from "next/image";
import { IoMdArrowForward } from "react-icons/io";
import { AiOutlineDash } from "react-icons/ai";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";

// Dropdown components
import TaskStatusDropdown from "@/components/shared/Dropdown/TaskStatusDropdown";
import TeamDropDown from "@/components/shared/Dropdown/TeamDropDown";
import AssigneeDropdown from "@/components/shared/Dropdown/AssigneeDropdown";
import ProjectsDropDown from "@/components/shared/Dropdown/ProjectsDropDown";
import PriorityDropdown from "@/components/shared/Dropdown/PriorityDropdown";
import LabelDropdown from "@/components/shared/Dropdown/LabelDropdown";
import SimpleDatePicker from "@/components/shared/DetailsOverview/SimpleDatePicker";
import { Task } from "@/types/tasks/Tasks";

interface TaskDetailsComponentProps {
  task: Task;
}

const TaskDetailsComponent: React.FC<TaskDetailsComponentProps> = ({ task }) => {
  // Dropdown state management
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [isTeamDropdownOpen, setIsTeamDropdownOpen] = useState(false);
  const [isMemberDropdownOpen, setIsMemberDropdownOpen] = useState(false);
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
  const [isLabelDropdownOpen, setIsLabelDropdownOpen] = useState(false);

  // Button refs for dropdown positioning
  const statusButtonRef = useRef<HTMLButtonElement>(null);
  const teamButtonRef = useRef<HTMLButtonElement>(null);
  const memberButtonRef = useRef<HTMLButtonElement>(null);
  const projectButtonRef = useRef<HTMLButtonElement>(null);
  const priorityButtonRef = useRef<HTMLButtonElement>(null);
  const labelButtonRef = useRef<HTMLButtonElement>(null);

  const handleFieldUpdate = (field: string, value: any) => {
    // TODO: Implement API call to update task
    console.log(`Updating ${field} to:`, value);
    // Here you would call your updateTask API
    // updateTask({ id: task.id, data: { [field]: value } });
  };



  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Grid Layout for aligned fields */}
      <div className="grid grid-cols-[120px_1fr] gap-y-4 gap-x-4">
        {/* Status */}
        <span className="text-sm text-gray-600 flex items-center">Status</span>
        <div>
          <button
            ref={statusButtonRef}
            onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
            className="py-1 text-sm flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2"
          >
            {task.status && (
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: task.status.color || "#9CA3AF" }}
              />
            )}
            {task.status?.name || "Select Status"}
          </button>
          <TaskStatusDropdown
            isOpen={isStatusDropdownOpen}
            onClose={() => setIsStatusDropdownOpen(false)}
            selectedStatus={task.status?.id || ""}
            onSelectStatus={(value) => handleFieldUpdate("status", value)}
            buttonRef={statusButtonRef}
          />
        </div>

        {/* Teams */}
        <span className="text-sm text-gray-600 flex items-center">Teams</span>
        <div>
          <button
            ref={teamButtonRef}
            onClick={() => setIsTeamDropdownOpen(!isTeamDropdownOpen)}
            className="py-1 text-sm flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2"
          >
            {task.team ? (
              <>
                <OfficeBagSVGComponent color="#2563eb" />
                <span>{task.team.name}</span>
              </>
            ) : (
              <>
                <OfficeBagSVGComponent color="#2563eb" />
                <span>Add Team</span>
              </>
            )}
          </button>
          <TeamDropDown
            isOpen={isTeamDropdownOpen}
            onClose={() => setIsTeamDropdownOpen(false)}
            selectedTeam={task.team?.id || ""}
            onSelectTeam={(value) => handleFieldUpdate("team", value)}
            buttonRef={teamButtonRef}
          />
        </div>

        {/* Members */}
        <span className="text-sm text-gray-600 flex items-center">Members</span>
        <div>
          <button
            ref={memberButtonRef}
            onClick={() => setIsMemberDropdownOpen(!isMemberDropdownOpen)}
            className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {task.assignees && task.assignees.length > 0 ? (
              <>
                {task.assignees[0].avatarUrl ? (
                  <Image
                    src={task.assignees[0].avatarUrl}
                    alt={task.assignees[0].displayName}
                    width={22}
                    height={22}
                    className="rounded-full"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-xs text-blue-600 font-bold">
                    {task.assignees[0].displayName?.charAt(0) || "?"}
                  </div>
                )}
                {task.assignees[0].displayName}
              </>
            ) : (
              "Add Member"
            )}
          </button>
          <AssigneeDropdown
            isOpen={isMemberDropdownOpen}
            onClose={() => setIsMemberDropdownOpen(false)}
            selectedAssignees={task.assignees?.map(a => a.id) || []}
            onSelectAssignees={(assigneeIds: string[]) => handleFieldUpdate("assignees", assigneeIds)}
            buttonRef={memberButtonRef}
          />
        </div>

        {/* Project */}
        <span className="text-sm text-gray-600 flex items-center">Project</span>
        <div>
          <button
            ref={projectButtonRef}
            onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
            className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {task.project ? (
              <>
                <span>{task.project.name}</span>
              </>
            ) : (
              "Add Project"
            )}
          </button>
          <ProjectsDropDown
            isOpen={isProjectDropdownOpen}
            onClose={() => setIsProjectDropdownOpen(false)}
            selectedProject={task.project?.id || null}
            onSelectProject={(value: string | null) => handleFieldUpdate("project", value)}
            buttonRef={projectButtonRef}
          />
        </div>

        {/* Dates */}
        <span className="text-sm text-gray-600 flex items-center">Dates</span>
        <div className="flex items-center gap-2 text-sm">
          <SimpleDatePicker
            value={task.startDate}
            onDateChange={(date) => handleFieldUpdate("startDate", date)}
            placeholder="Start Date"
          />
          <IoMdArrowForward />
          <SimpleDatePicker
            value={task.endDate || ""}
            onDateChange={(date) => handleFieldUpdate("endDate", date)}
            placeholder="End-Date"
          />
        </div>

        {/* Priority */}
        <span className="text-sm text-gray-600 flex items-center">Priority</span>
        <div>
          <button
            ref={priorityButtonRef}
            onClick={() => setIsPriorityDropdownOpen(!isPriorityDropdownOpen)}
            className="text-sm text-gray-900 flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {task.priority ? (
              task.priority.charAt(0).toUpperCase() + task.priority.slice(1)
            ) : (
              <AiOutlineDash className="text-gray-800 w-5 h-5" />
            )}
          </button>
          <PriorityDropdown
            isOpen={isPriorityDropdownOpen}
            onClose={() => setIsPriorityDropdownOpen(false)}
            selectedPriority={task.priority}
            onSelectPriority={(value) => handleFieldUpdate("priority", value)}
            buttonRef={priorityButtonRef}
          />
        </div>

        {/* Label */}
        <span className="text-sm text-gray-600 flex items-center">Label</span>
        <div>
          <button
            ref={labelButtonRef}
            onClick={() => setIsLabelDropdownOpen(!isLabelDropdownOpen)}
            className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            <LabelSVGComponent color="#2563eb" />
            <span>Add Label</span>
          </button>
          <LabelDropdown
            isOpen={isLabelDropdownOpen}
            onClose={() => setIsLabelDropdownOpen(false)}
            selectedLabel={""}
            onSelectLabel={(value) => handleFieldUpdate("label", value)}
            buttonRef={labelButtonRef}
          />
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsComponent;
