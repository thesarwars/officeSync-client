/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import Image from "next/image";
import { IoMdArrowForward } from "react-icons/io";
import { AiOutlineDash } from "react-icons/ai";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";

// Task-specific components
import TaskStatusDropdown from "./TaskDetails/components/TaskStatusDropdown";

// Constants
import {
  initialTaskStatuses,
  priorityOptions,
  teamOptions,
  memberOptions,
  projectOptions,
  labelOptions,
  mockTaskData,
} from "./constants";
import DropdownField from "@/components/shared/DetailsOverview/DropdownField";
import SimpleDatePicker from "@/components/shared/DetailsOverview/SimpleDatePicker";

const TaskDetailsComponent = () => {
  const [task, setTask] = useState(mockTaskData);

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

  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Grid Layout for aligned fields */}
      <div className="grid grid-cols-[120px_1fr] gap-y-4 gap-x-4">
        {/* Status */}
        <span className="text-sm text-gray-600">Status</span>
        <TaskStatusDropdown
          value={task.status}
          statuses={initialTaskStatuses}
          onSelect={(value) => handleFieldUpdate("status", value)}
        />

        {/* Teams */}
        <span className="text-sm text-gray-600">Teams</span>
        <DropdownField
          value={task.team}
          options={teamOptions}
          onSelect={(value) => handleFieldUpdate("team", value)}
          renderButton={(value) => (
            <button className="py-1 text-sm flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2">
              <OfficeBagSVGComponent color="#2563eb" />
              {value
                ? teamOptions.find((opt) => opt.value === value)?.label
                : "Add Team"}
            </button>
          )}
        />

        {/* Members */}
        <span className="text-sm text-gray-600">Members</span>
        <DropdownField
          value={task.member}
          options={memberOptions.map((member) => ({
            value: member,
            label: member.name,
            icon: (
              <Image
                src={member.avatar}
                alt={member.name}
                width={20}
                height={20}
                className="rounded-full"
              />
            ),
          }))}
          onSelect={(value) => handleFieldUpdate("member", value)}
          renderButton={(value) => (
            <button className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1">
              {value ? (
                <>
                  <Image
                    src={value.avatar}
                    alt={value.name}
                    width={22}
                    height={22}
                    className="rounded-full"
                  />
                  {value.name}
                </>
              ) : (
                "Add Member"
              )}
            </button>
          )}
        />

        {/* Project */}
        <span className="text-sm text-gray-600">Project</span>
        <DropdownField
          value={task.project}
          options={projectOptions.map((project) => ({
            value: project,
            label: project.name,
            icon: (
              <Image
                src={project.avatar}
                alt={project.name}
                width={20}
                height={20}
              />
            ),
          }))}
          onSelect={(value) => handleFieldUpdate("project", value)}
          renderButton={(value) => (
            <button className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1">
              {value ? (
                <>
                  <Image
                    src={value.avatar}
                    alt={value.name}
                    width={22}
                    height={22}
                  />
                  {value.name}
                </>
              ) : (
                "Add Project"
              )}
            </button>
          )}
        />

        {/* Dates */}
        <span className="text-sm text-gray-600">Dates</span>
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
        <span className="text-sm text-gray-600">Priority</span>
        <DropdownField
          value={task.priority}
          options={priorityOptions}
          onSelect={(value) => handleFieldUpdate("priority", value)}
          renderButton={(value) => (
            <button className="text-sm text-gray-900 flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1">
              {value ? (
                priorityOptions.find((opt) => opt.value === value)?.label
              ) : (
                <AiOutlineDash className="text-gray-400" />
              )}
            </button>
          )}
        />

        {/* Label */}
        <span className="text-sm text-gray-600">Label</span>
        <DropdownField
          value={task.label}
          options={labelOptions}
          onSelect={(value) => handleFieldUpdate("label", value)}
          renderButton={(value) => (
            <button className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1">
              <LabelSVGComponent color="#2563eb" />
              {value
                ? labelOptions.find((opt) => opt.value === value)?.label
                : "Add Label"}
            </button>
          )}
        />
      </div>
    </div>
  );
};

export default TaskDetailsComponent;
