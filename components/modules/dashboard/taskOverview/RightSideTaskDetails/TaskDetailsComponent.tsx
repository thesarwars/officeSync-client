/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, useMemo, useEffect, useCallback } from "react";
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
import { useUpdateTaskMutation } from "@/lib/api/tasksApi";
import { toast } from "sonner";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";
import useDebounce from "@/hooks/useDebounce";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";
import EditableField from "../../ProjectOverview/RightSideProjectDetails/ProjectDetails/components/EditableField";
import RichTextEditorModal from "../../ProjectOverview/RightSideProjectDetails/ProjectDetails/components/RichTextEditorModal";
import SafeHtml from "@/components/shared/SafeHtml";
import { useGetTaskStatusesQuery, useGetTaskLabelsQuery } from "@/lib/api/settingsApi";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";

import { useOptimisticHandover } from "@/hooks/useOptimisticHandover";

interface TaskDetailsComponentProps {
  task: Task;
}

const TaskDetailsComponent: React.FC<TaskDetailsComponentProps> = ({ task }) => {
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

  // Fetch metadata for instant mapping
  const { data: statusesData } = useGetTaskStatusesQuery({});
  const { data: teamsData } = useGetTeamsQuery({});
  const { data: membersData } = useGetMembersQuery({});
  const { data: projectsData } = useGetAllProjectsQuery({});
  const { data: labelsData } = useGetTaskLabelsQuery({});

  const {
    displayData: rawDisplayTask,
    updateOptimistic,
    clearOptimistic,
  } = useOptimisticHandover<Task>(task);

  // Enrich display data with full objects from metadata queries to avoid "bare ID" flicker
  // or question marks when the cache is patched with IDs.
  const displayTask = useMemo(() => {
    if (!rawDisplayTask) return null;
    const enriched = { ...rawDisplayTask };

    // Helper to resolve a single ID or object with ID into a full object from metadata
    const resolve = (item: any, source: any[]) => {
      const id = item?.id || item;
      if (!id) return item;
      return source?.find((s) => String(s.id) === String(id)) || item;
    };

    // Enrich fields
    if (enriched.status) enriched.status = resolve(enriched.status, statusesData?.data);
    if (enriched.team) enriched.team = resolve(enriched.team, teamsData?.data);
    if (enriched.project) enriched.project = resolve(enriched.project, (projectsData as any));
    if (enriched.label) enriched.label = resolve(enriched.label, labelsData?.data);
    
    // Enrich assignees
    if (Array.isArray(enriched.assignees) && membersData?.data) {
      enriched.assignees = enriched.assignees.map((a: any) => resolve(a, membersData.data));
    }

    return enriched;
  }, [rawDisplayTask, statusesData, teamsData, projectsData, labelsData, membersData]);

  const lastSyncedIds = useRef("");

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

  const handleFieldUpdate = useCallback(async (field: string, value: any) => {
    let apiField = field;
    let apiValue = value;

    if (field === "status") {
      apiField = "statusId";
      const status = statusesData?.data?.find((s: any) => String(s.id) === String(value));
      if (status) updateOptimistic({ status });
    } else if (field === "team") {
      apiField = "teamId";
      const team = teamsData?.data?.find((t: any) => String(t.id) === String(value));
      if (team) updateOptimistic({ team });
    } else if (field === "priority") {
      updateOptimistic({ priority: value });
    } else if (field === "budget") {
      apiValue = Number(value);
      updateOptimistic({ budget: apiValue });
    } else if (field === "assignees") {
      apiField = "assignees";
      // Ensure value is handled as IDs, then filter full objects
      const selectedMembers = membersData?.data?.filter((m: any) => 
        value.some((id: any) => String(id) === String(m.id))
      );
      updateOptimistic({ assignees: selectedMembers });
    } else if (field === "project") {
      apiField = "projectId";
      const project = (projectsData as any)?.find((p: any) => String(p.id) === String(value));
      updateOptimistic({ project: project || null });
    } else if (field === "label") {
      apiField = "labelId"; 
      const label = labelsData?.data?.find((l: any) => String(l.id) === String(value));
      updateOptimistic({ label: label || null });
    } else if (field === "startDate" || field === "endDate" || field === "description") {
      updateOptimistic({ [field]: value });
    }

    try {
      const res = await updateTask({ id: task.id, data: { [apiField]: apiValue } }).unwrap();
      if (!res.success) {
        toast.error(res.message || "Failed to update task");
        clearOptimistic();
      }
    } catch (error: any) {
      console.error("Failed to update task", error);
      const errorMessage = error?.data?.message || error?.message || "Failed to update task";
      toast.error(errorMessage);
      clearOptimistic();
    }
  }, [task.id, updateTask, statusesData, teamsData, projectsData, membersData, labelsData, updateOptimistic, clearOptimistic]);

  // Local state for debounced member selection
  const [localAssignees, setLocalAssignees] = useState<string[]>([]);
  const debouncedAssignees = useDebounce(localAssignees, 1000);
  const isFirstRender = useRef(true);

  // Sync local state when task data changes
  useEffect(() => {
    if (task?.assignees) {
      const assigneeIds = task.assignees.map((a: any) => a.id);
      const serverIds = [...assigneeIds].sort().join(",");
      
      if (lastSyncedIds.current !== serverIds) {
          // Use a microtask/timeout to avoid "state update during render" style warnings or cascading render lint errors
          // while ensuring the local selection matches the server's truth if it changed externally.
          Promise.resolve().then(() => {
            setLocalAssignees(assigneeIds);
            lastSyncedIds.current = serverIds;
          });
      }
    }
  }, [task?.assignees]);

  // Handle debounced API call
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    
    // Check if the IDs actually changed from the last synced value
    const debouncedIds = [...debouncedAssignees].sort().join(",");
    
    if (debouncedIds !== lastSyncedIds.current) {
      lastSyncedIds.current = debouncedIds;
      handleFieldUpdate("assignees", debouncedAssignees);
    }
  }, [debouncedAssignees, handleFieldUpdate]);

  if (!displayTask) return null;

  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Grid Layout for aligned fields */}
      <div className="grid grid-cols-[120px_1fr] gap-y-4 gap-x-2 md:gap-x-3 lg:gap-x-4 items-center">
        {/* Status */}
        <span className="text-sm text-gray-600 flex items-center">Status</span>
        <div>
          <button
            ref={statusButtonRef}
            onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
            className="py-1 text-sm flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2"
          >
            {displayTask.status ? (
                <>
                    {displayTask.status && (
                    <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: displayTask.status.color || "#9CA3AF" }}
                    />
                    )}
                    {displayTask.status.name || "Select Status"}
                </>
            ) : (
                "Select Status"
            )}
          </button>
          <TaskStatusDropdown
            isOpen={isStatusDropdownOpen}
            onClose={() => setIsStatusDropdownOpen(false)}
            selectedStatus={displayTask.status?.id || ""}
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
            {displayTask.team ? (
              <>
                {TeamIcon ? (
                  React.createElement(TeamIcon as React.FC<{ className?: string }>, { className: "w-5 h-5 text-gray-700" })
                ) : (
                  <OfficeBagSVGComponent color="#2563eb" />
                )}
                <span>{displayTask.team.name}</span>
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
            {(displayTask.assignees && displayTask.assignees.length > 0) ? (
                <div className="flex flex-wrap items-center gap-2">
                    {displayTask.assignees.slice(0, 1).map((member: any) => {
                        if (!member) return null;
                        return (
                            <React.Fragment key={member.id}>
                                {member.avatarUrl ? (
                                  <Image
                                    src={member.avatarUrl}
                                    alt={member.displayName}
                                    width={22}
                                    height={22}
                                    className="rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-600 font-bold">
                                    {member.displayName?.charAt(0) || "?"}
                                  </div>
                                )}
                                <span className="text-sm">{member.displayName}</span>
                            </React.Fragment>
                        );
                    })}
                    {displayTask.assignees.length > 1 && (
                        <span className="text-xs text-gray-500">+{displayTask.assignees.length - 1} more</span>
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
            onSelectAssignees={(assigneeIds: string[]) => setLocalAssignees(assigneeIds)}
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
            {displayTask.project ? (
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
            selectedProject={displayTask.project?.id || null}
            onSelectProject={(value: string | null) => handleFieldUpdate("project", value)}
            buttonRef={projectButtonRef}
          />
        </div>

        {/* Dates */}
        <span className="text-sm text-gray-600 flex items-center">Dates</span>
        <div className="flex items-center gap-2 text-sm">
          <SimpleDatePicker
            value={displayTask.startDate || null}
            onDateChange={(date: string) => handleFieldUpdate("startDate", date)}
            placeholder="Start Date"
          />
          <IoMdArrowForward />
          <SimpleDatePicker
            value={displayTask.endDate || null}
            onDateChange={(date: string) => handleFieldUpdate("endDate", date)}
            placeholder="End-Date"
          />
        </div>

        {/* Budget */}
        <span className="text-sm text-gray-600 flex items-center">Budget</span>
        <EditableField
          value={displayTask.budget?.toString() || ""}
          onUpdate={(value) => handleFieldUpdate("budget", value)}
          placeholder="Add Budget"
        />

        {/* Priority */}
        <span className="text-sm text-gray-600 flex items-center">Priority</span>
        <div>
          <button
            ref={priorityButtonRef}
            onClick={() => setIsPriorityDropdownOpen(!isPriorityDropdownOpen)}
            className="text-sm text-gray-900 flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {displayTask.priority ? (
              displayTask.priority.charAt(0).toUpperCase() + displayTask.priority.slice(1)
            ) : (
              <AiOutlineDash className="text-gray-800 w-5 h-5" />
            )}
          </button>
          <PriorityDropdown
            isOpen={isPriorityDropdownOpen}
            onClose={() => setIsPriorityDropdownOpen(false)}
            selectedPriority={displayTask.priority}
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
              <div className="flex items-center gap-2">
                <LabelSVGComponent color={displayTask.label?.color || "#2563eb"} />
                <span>{displayTask.label?.name || "Add Label"}</span>
              </div>
          </button>
          <LabelDropdown
            isOpen={isLabelDropdownOpen}
            onClose={() => setIsLabelDropdownOpen(false)}
            selectedLabel={displayTask.label?.id || ""}
            onSelectLabel={(value) => handleFieldUpdate("label", value)}
            buttonRef={labelButtonRef}
          />
        </div>

        {/* Description */}
        <span className="text-sm text-gray-600">Description</span>
        <button
          onClick={() => setIsDescriptionModalOpen(true)}
          className="text-sm pl-2 text-gray-500 hover:text-gray-700 w-fit text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <SafeHtml 
                html={(!isHtmlEmpty(displayTask?.description) && displayTask.description) ? displayTask.description : "Add Description"} 
            />
          </div>
        </button>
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
