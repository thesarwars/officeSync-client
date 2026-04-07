/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, useMemo } from "react";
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

// Types & API
import { Task } from "@/types/tasks/Tasks";
import { useUpdateTaskMutation } from "@/lib/api/tasksApi";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";

// Shared Components
import EditableField from "@/components/shared/DetailsOverview/EditableField";
import RichTextEditorModal from "@/components/shared/DetailsOverview/RichTextEditorModal";
import DetailRow from "@/components/shared/DetailsOverview/DetailRow";
import SafeHtml from "@/components/shared/SafeHtml";

// Hooks
import { useDetailsState } from "@/hooks/useDetailsState";

interface TaskDetailsComponentProps {
  task: Task;
}

const TaskDetailsComponent = ({ task }: TaskDetailsComponentProps) => {
  const [updateTask] = useUpdateTaskMutation();
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);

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

  const {
    displayData: displayTask,
    handleFieldUpdate,
    localAssignees,
    pendingFields,
    metadata
  } = useDetailsState<Task>({
    entity: task,
    updateMutation: updateTask,
    entityType: "task"
  });

  const icon = displayTask?.project?.icon;
  const ProjectIcon = useMemo(() => {
    if (!icon) return null;
    return getLibraryIcon(icon);
  }, [icon]);

  const teamIcon = displayTask?.team?.icon;
  const TeamIcon = useMemo(() => {
    if (!teamIcon) return null;
    return getTeamIcon(teamIcon);
  }, [teamIcon]);

  if (!displayTask) return null;

  return (
    <div className="px-4 pb-4 space-y-4">
      <div className="grid grid-cols-[120px_1fr] gap-y-4 gap-x-2 md:gap-x-3 lg:gap-x-4 items-center">
        {/* Status */}
        <DetailRow label="Status">
          <button
            ref={statusButtonRef}
            onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
            className="py-1 text-sm flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2"
          >
            {displayTask.status ? (
                <>
                    <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: displayTask?.status?.color || "#9CA3AF" }}
                    />
                    {displayTask?.status?.name || "Select Status"}
                </>
            ) : (
                "Select Status"
            )}
          </button>
          <TaskStatusDropdown
            isOpen={isStatusDropdownOpen}
            onClose={() => setIsStatusDropdownOpen(false)}
            selectedStatus={displayTask.status?.id || ""}
            onSelectStatus={(value: any) => handleFieldUpdate("status", value)}
            buttonRef={statusButtonRef}
          />
        </DetailRow>

        {/* Teams */}
        <DetailRow label="Teams">
          <button
            ref={teamButtonRef}
            onClick={() => setIsTeamDropdownOpen(!isTeamDropdownOpen)}
            className="py-1 text-sm flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2"
          >
            {displayTask.team ? (
              <>
                {TeamIcon ? (
                  React.createElement(TeamIcon as React.FC<{ className?: string }>, { className: "w-5 h-5 text-gray-700" })
                ) : (
                  <OfficeBagSVGComponent color="#2563eb" />
                )}
                <span>{displayTask?.team?.name}</span>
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
            selectedTeam={displayTask.team?.id || ""}
            onSelectTeam={(value: any) => handleFieldUpdate("team", value)}
            buttonRef={teamButtonRef}
          />
        </DetailRow>

        {/* Members */}
        <DetailRow label="Members">
          <button
            ref={memberButtonRef}
            onClick={() => setIsMemberDropdownOpen(!isMemberDropdownOpen)}
            className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {(displayTask?.assignees && displayTask?.assignees?.length > 0) ? (
                <div className="flex flex-wrap items-center gap-2">
                    {displayTask?.assignees?.slice(0, 3).map((member: any) => {
                        if (!member) return null;
                        return (
                            <React.Fragment key={member?.id}>
                                {member?.avatarUrl ? (
                                  <Image
                                    src={member?.avatarUrl}
                                    alt={member?.displayName}
                                    width={22}
                                    height={22}
                                    className="rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-600 font-bold">
                                    {member?.displayName?.charAt(0) || "?"}
                                  </div>
                                )}
                                <span className="text-sm">{member?.displayName}</span>
                            </React.Fragment>
                        );
                    })}
                    {displayTask?.assignees?.length > 3 && (
                        <span className="text-xs text-gray-500">+{displayTask?.assignees?.length - 3} more</span>
                    )}
                </div>
            ) : (
              "Add Member"
            )}
          </button>
          <AssigneeDropdown
            isOpen={isMemberDropdownOpen}
            onClose={() => setIsMemberDropdownOpen(false)}
            selectedAssignees={localAssignees}
            onSelectAssignees={(assigneeIds: string[]) => handleFieldUpdate("assignees", assigneeIds)}
            buttonRef={memberButtonRef}
            isPending={pendingFields.has('assignees')}
          />
        </DetailRow>

        {/* Project */}
        <DetailRow label="Project">
          <button
            ref={projectButtonRef}
            onClick={() => !displayTask?.project && setIsProjectDropdownOpen(!isProjectDropdownOpen)}
            disabled={!!displayTask?.project}
            className={`flex items-center gap-1 text-sm w-fit rounded px-2 py-1 ${
                displayTask?.project ? "cursor-not-allowed opacity-80" : "hover:underline hover:bg-gray-50"
            }`}
          >
            {displayTask?.project ? (
              <>
                {ProjectIcon ? (
                  React.createElement(ProjectIcon as React.FC<{ className?: string }>, { className: "w-5 h-5 text-gray-700" })
                ) : (
                  <OfficeBagSVGComponent color="#2563eb" />
                )}
                <span>{displayTask.project.name}</span>
              </>
            ) : (
              "Add Project"
            )}
          </button>
          <ProjectsDropDown
            isOpen={isProjectDropdownOpen}
            onClose={() => setIsProjectDropdownOpen(false)}
            selectedProject={displayTask?.project?.id || null}
            onSelectProject={(value: string | null) => handleFieldUpdate("project", value)}
            buttonRef={projectButtonRef}
            projects={metadata.projects}
          />
        </DetailRow>

        {/* Dates */}
        <DetailRow label="Dates" className="flex items-center gap-2 text-sm">
          <SimpleDatePicker
            value={displayTask?.startDate || null}
            onDateChange={(date) => { handleFieldUpdate("startDate", date); }}
            placeholder="Start Date"
          />
          <IoMdArrowForward />
          <SimpleDatePicker
            value={displayTask?.endDate || null}
            onDateChange={(date) => { handleFieldUpdate("endDate", date); }}
            placeholder="End-Date"
          />
        </DetailRow>

        {/* Budget */}
        <DetailRow label="Budget">
          <EditableField
            value={displayTask?.budget?.toString() || ""}
            onUpdate={(value: any) => handleFieldUpdate("budget", value)}
            placeholder="Add Budget"
            prefix="$"
          />
        </DetailRow>

        {/* Priority */}
        <DetailRow label="Priority">
          <button
            ref={priorityButtonRef}
            onClick={() => setIsPriorityDropdownOpen(!isPriorityDropdownOpen)}
            className="text-sm text-gray-900 flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {displayTask?.priority ? (
              displayTask?.priority.charAt(0).toUpperCase() + displayTask?.priority.slice(1)
            ) : (
              <AiOutlineDash className="text-gray-800 w-5 h-5" />
            )}
          </button>
          <PriorityDropdown
            isOpen={isPriorityDropdownOpen}
            onClose={() => setIsPriorityDropdownOpen(false)}
            selectedPriority={displayTask?.priority}
            onSelectPriority={(value: any) => handleFieldUpdate("priority", value)}
            buttonRef={priorityButtonRef}
          />
        </DetailRow>

        {/* Label */}
        <DetailRow label="Label">
          <button
            ref={labelButtonRef}
            onClick={() => setIsLabelDropdownOpen(!isLabelDropdownOpen)}
            className="flex flex-wrap items-center gap-2 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
              <div className="flex flex-wrap items-center gap-2">
                {(displayTask?.activeLabels && displayTask?.activeLabels?.length > 0) ? (
                  displayTask?.activeLabels?.map((label: any) => (
                    <div key={label?.id} className="flex items-center gap-1.5 bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
                      <LabelSVGComponent color={label?.color || "#2563eb"} className="w-4 h-4" />
                      <span className="text-gray-900">{label?.name}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center gap-2">
                    <LabelSVGComponent color="#D1D5DB" />
                    <span className="text-gray-500">Add Label</span>
                  </div>
                )}
              </div>
          </button>
          <LabelDropdown
            isOpen={isLabelDropdownOpen}
            onClose={() => setIsLabelDropdownOpen(false)}
            selectedLabels={displayTask?.activeLabels?.map((l: any) => l.id) || []}
            onSelectLabels={(values: string[]) => {
              handleFieldUpdate("labels", values);
            }}
            buttonRef={labelButtonRef}
            isPending={pendingFields.has('labels')}
          />
        </DetailRow>

        {/* Description */}
        <DetailRow label="Description">
          <button
            onClick={() => setIsDescriptionModalOpen(true)}
            className="text-sm pl-2 text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
          >
            <div className="line-clamp-2 max-h-10 overflow-hidden">
              <SafeHtml 
                  html={(!isHtmlEmpty(displayTask?.description) && displayTask?.description) ? displayTask?.description : "Add Description"} 
              />
            </div>
          </button>
        </DetailRow>
      </div>

      <RichTextEditorModal
        isOpen={isDescriptionModalOpen}
        onClose={() => setIsDescriptionModalOpen(false)}
        onSave={(content) => handleFieldUpdate("description", content)}
        initialContent={displayTask?.description || ""}
        title="Edit Description"
        placeholder="Add Description"
      />
    </div>
  );
};

export default TaskDetailsComponent;
