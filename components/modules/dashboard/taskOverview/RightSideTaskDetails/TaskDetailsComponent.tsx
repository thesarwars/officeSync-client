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

// Constants
import {
  initialTaskStatuses,
  priorityOptions,
  teamOptions,
  memberOptions,
  projectOptions,
  labelOptions,
  mockTaskData,
} from "../../../../shared/Teams/constants";
import SimpleDatePicker from "@/components/shared/DetailsOverview/SimpleDatePicker";

const TaskDetailsComponent = () => {
  // Convert mockTaskData to use IDs for member and project
  const [task, setTask] = useState({
    ...mockTaskData,
    member: typeof mockTaskData.member === 'object' ? mockTaskData.member.id : mockTaskData.member,
    project: typeof mockTaskData.project === 'object' ? mockTaskData.project.id : mockTaskData.project,
  });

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
    // Validate dates
    if (field === "endDate" && task.startDate && value) {
      if (new Date(value) < new Date(task.startDate)) {
        alert("End date cannot be before start date");
        return;
      }
    }
    if (field === "startDate" && task.endDate && value) {
      if (new Date(value) > new Date(task.endDate)) {
        alert("Start date cannot be after end date");
        return;
      }
    }

    setTask((prev) => ({ ...prev, [field]: value }));
    // Here you would call your updateTask API
    // updateTask({ [field]: value });
  };

  // Get selected member object
  const selectedMember = task.member
    ? memberOptions.find((m) => m.id === task.member)
    : null;

  // Get selected project object
  const selectedProject = task.project
    ? projectOptions.find((p) => p.id === task.project)
    : null;

  // Get selected status object
  const selectedStatus = initialTaskStatuses.find(
    (s) => s.name === task.status
  );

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
            {selectedStatus && (
              <div className={`w-3 h-3 rounded-full ${selectedStatus.color}`} />
            )}
            {task.status || "Select Status"}
          </button>
          <TaskStatusDropdown
            isOpen={isStatusDropdownOpen}
            onClose={() => setIsStatusDropdownOpen(false)}
            selectedStatus={task.status}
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
                {teamOptions.find((opt) => opt.value === task.team)?.icon && (
                  <Image
                    src={teamOptions.find((opt) => opt.value === task.team)!.icon}
                    alt="Team"
                    width={20}
                    height={20}
                    className="rounded"
                  />
                )}
                <span>{teamOptions.find((opt) => opt.value === task.team)?.label}</span>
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
            selectedTeam={task.team}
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
            {selectedMember ? (
              <>
                <Image
                  src={selectedMember.avatar}
                  alt={selectedMember.name}
                  width={22}
                  height={22}
                  className="rounded-full"
                />
                {selectedMember.name}
              </>
            ) : (
              "Add Member"
            )}
          </button>
          <AssigneeDropdown
            isOpen={isMemberDropdownOpen}
            onClose={() => setIsMemberDropdownOpen(false)}
            selectedAssignee={task.member}
            onSelectAssignee={(value) => handleFieldUpdate("member", value)}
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
            {selectedProject ? (
              <>
                <Image
                  src={selectedProject.avatar}
                  alt={selectedProject.name}
                  width={22}
                  height={22}
                />
                {selectedProject.name}
              </>
            ) : (
              "Add Project"
            )}
          </button>
          <ProjectsDropDown
            isOpen={isProjectDropdownOpen}
            onClose={() => setIsProjectDropdownOpen(false)}
            selectedProject={task.project}
            onSelectProject={(value) => handleFieldUpdate("project", value)}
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
            value={task.endDate}
            onDateChange={(date) => handleFieldUpdate("endDate", date)}
            placeholder="End Date"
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
              priorityOptions.find((opt) => opt.value === task.priority)?.label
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
            {task.label ? (
              <>
                {labelOptions.find((opt) => opt.value === task.label)?.icon && (
                  <Image
                    src={labelOptions.find((opt) => opt.value === task.label)!.icon}
                    alt="Label"
                    width={20}
                    height={20}
                    className="rounded"
                  />
                )}
                <span>{labelOptions.find((opt) => opt.value === task.label)?.label}</span>
              </>
            ) : (
              <>
                <LabelSVGComponent color="#2563eb" />
                <span>Add Label</span>
              </>
            )}
          </button>
          <LabelDropdown
            isOpen={isLabelDropdownOpen}
            onClose={() => setIsLabelDropdownOpen(false)}
            selectedLabel={task.label}
            onSelectLabel={(value) => handleFieldUpdate("label", value)}
            buttonRef={labelButtonRef}
          />
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsComponent;
