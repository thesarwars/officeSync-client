/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import { AiOutlineDash } from "react-icons/ai";
import RightSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Right";
import LeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Lead";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";

// Components
import ProjectHeader from "./ProjectDetails/components/ProjectHeader";
import EditableField from "./ProjectDetails/components/EditableField";
import SimpleDatePicker from "../../../../shared/DetailsOverview/SimpleDatePicker";
import RichTextEditorModal from "./ProjectDetails/components/RichTextEditorModal";
import ProjectStatusDropdown from "@/components/shared/Dropdown/ProjectStatusDropdown";
import PriorityDropdown from "@/components/shared/Dropdown/PriorityDropdown";
import LeadDropdown from "@/components/shared/Dropdown/LeadDropdown";
import TeamDropdown from "@/components/shared/Dropdown/TeamDropDown";
import MembersDropdown from "@/components/shared/Dropdown/MembersDropdown";
import MembersSVGComponent from "@/public/assets/dashboard-svg/Members";
import SafeHtml from "@/components/shared/SafeHtml";

// Constants
import {
  priorityOptions,
} from "./constants";
import { teamOptions } from "@/components/shared/Teams/constants";
import { useUpdateProjectMutation } from "@/lib/api/projectsApi";
import { Project } from "@/types/projects/Projects";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";
import { toast } from "sonner";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";
import useDebounce from "@/hooks/useDebounce";
import { useGetProjectStatusesQuery } from "@/lib/api/settingsApi";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";

import { useOptimisticHandover } from "@/hooks/useOptimisticHandover";

interface ProjectDetailsComponentProps {
  project?: Project;
}

const ProjectDetailsComponent: React.FC<ProjectDetailsComponentProps> = ({ project }) => {
  const [updateProject] = useUpdateProjectMutation();
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);

  // Dropdown states
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
  const [isLeadDropdownOpen, setIsLeadDropdownOpen] = useState(false);
  const [isMembersDropdownOpen, setIsMembersDropdownOpen] = useState(false);
  const [isTeamDropdownOpen, setIsTeamDropdownOpen] = useState(false);

  // Button refs
  const statusButtonRef = useRef<HTMLButtonElement>(null);
  const priorityButtonRef = useRef<HTMLButtonElement>(null);
  const leadButtonRef = useRef<HTMLButtonElement>(null);
  const membersButtonRef = useRef<HTMLButtonElement>(null);
  const teamButtonRef = useRef<HTMLButtonElement>(null);

  // Fetch metadata for instant mapping
  const { data: statusesData } = useGetProjectStatusesQuery({});
  const { data: teamsData } = useGetTeamsQuery({});
  const { data: membersData } = useGetMembersQuery({});

  const {
    displayData: rawDisplayProject,
    updateOptimistic,
    clearOptimistic,
  } = useOptimisticHandover<Project>(project);

  // Enrich display data with full objects from metadata queries to avoid "bare ID" flicker
  // or question marks when the cache is patched with IDs.
  const displayProject = useMemo(() => {
    if (!rawDisplayProject) return null;
    const enriched = { ...rawDisplayProject };

    // Helper to resolve a single ID or object with ID into a full object from metadata
    const resolve = (item: any, source: any[]) => {
      const id = item?.id || item;
      if (!id) return item;
      return source?.find((s) => String(s.id) === String(id)) || item;
    };

    // Enrich fields
    if (enriched.status) enriched.status = resolve(enriched.status, statusesData?.data);
    if (enriched.team) enriched.team = resolve(enriched.team, teamsData?.data);
    if (enriched.lead) enriched.lead = resolve(enriched.lead, membersData?.data);
    
    // Enrich assignees
    if (Array.isArray(enriched.assignees) && membersData?.data) {
      enriched.assignees = enriched.assignees.map((a: any) => resolve(a, membersData.data));
    }

    return enriched;
  }, [rawDisplayProject, statusesData, teamsData, membersData]);

  const lastSyncedIds = useRef("");

  const teamIconName = displayProject?.team?.icon;
  const TeamIcon = useMemo(() => {
    if (!teamIconName) return null;
    return getTeamIcon(teamIconName);
  }, [teamIconName]);

  const handleFieldUpdate = useCallback(async (field: string, value: any) => {
    if (!project) return;
    
    // Map internal field names to API field names
    let apiField = field;
    let apiValue = value;

    if (field === "status") {
      apiField = "statusId";
      const status = statusesData?.data?.find((s: any) => String(s.id) === String(value));
      if (status) updateOptimistic({ status });
    } else if (field === "lead") {
      apiField = "leadId";
      const lead = membersData?.data?.find((m: any) => String(m.id) === String(value));
      updateOptimistic({ lead: lead || undefined });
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
    } else if (field === "name" || field === "shortSummary" || field === "description" || field === "icon" || field === "startDate" || field === "endDate") {
      updateOptimistic({ [field]: value });
    }

    try {
      // console.log("apiField", apiField);
      // console.log("apiValue", apiValue);
      const res = await updateProject({ id: project.id, data: { [apiField]: apiValue } }).unwrap();
      // console.log("res", res);
      if (!res.success) {
        toast.error(res.message || "Failed to update project");
        clearOptimistic();
      }
    } catch (error: any) {
      console.error("Failed to update project", error);
      const errorMessage = error?.data?.message || error?.message || "Failed to update project";
      toast.error(errorMessage);
      clearOptimistic();
    }
  }, [project, updateProject, statusesData, membersData, teamsData, updateOptimistic, clearOptimistic]);

  // Local state for debounced member selection
  const [localAssignees, setLocalAssignees] = useState<string[]>([]);
  const debouncedAssignees = useDebounce(localAssignees, 1000);
  const isFirstRender = useRef(true);

  // Sync local state when project data changes
  useEffect(() => {
    if (project?.assignees) {
      const assigneeIds = project.assignees.map((m) => m.id);
      const serverIds = [...assigneeIds].sort().join(",");

      // If server state is different from our last known synced state,
      // it means the server has updated (either from our change or someone else's)
      if (lastSyncedIds.current !== serverIds) {
          Promise.resolve().then(() => {
            setLocalAssignees(assigneeIds);
            lastSyncedIds.current = serverIds;
          });
      }
    }
  }, [project?.assignees]);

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

  if (!displayProject) return null;

  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Project Header */}
      <ProjectHeader
        name={displayProject.name}
        shortSummary={displayProject.shortSummary || ""}
        icon={displayProject.icon}
        onUpdate={handleFieldUpdate}
      />

      {/* Grid Layout for aligned fields */}
      <div className="grid grid-cols-[120px_1fr] gap-y-4 gap-x-2 md:gap-x-3 lg:gap-x-4 items-center">
        {/* Status */}
        <span className="text-sm text-gray-600">Status</span>
        <div className="relative">
          <button
            ref={statusButtonRef}
            onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
            className="text-sm font-medium flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {displayProject.status ? (
              <>
                <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: displayProject.status.color || "#9CA3AF" }}
                />
                <span>{displayProject.status.name}</span>
              </>
            ) : (
              <span className="text-gray-500">Add Status</span>
            )}
          </button>
          <ProjectStatusDropdown
            isOpen={isStatusDropdownOpen}
            onClose={() => setIsStatusDropdownOpen(false)}
            selectedStatus={displayProject.status?.id || ""}
            onSelectStatus={(status) => handleFieldUpdate("status", status)}
            buttonRef={statusButtonRef}
          />
        </div>

        {/* Priority */}
        <span className="text-sm text-gray-600">Priority</span>
        <div className="relative">
          <button
            ref={priorityButtonRef}
            onClick={() => setIsPriorityDropdownOpen(!isPriorityDropdownOpen)}
            className="text-sm text-gray-900 flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {displayProject.priority ? (
              priorityOptions.find((opt) => opt.value === displayProject.priority)?.label || displayProject.priority
            ) : (
              <AiOutlineDash className="text-gray-900 w-5 h-5" />
            )}
          </button>
          <PriorityDropdown
            isOpen={isPriorityDropdownOpen}
            onClose={() => setIsPriorityDropdownOpen(false)}
            selectedPriority={displayProject.priority}
            onSelectPriority={(priority) => handleFieldUpdate("priority", priority)}
            buttonRef={priorityButtonRef}
          />
        </div>

        {/* Lead */}
        <span className="text-sm text-gray-600">Lead</span>
        <div className="relative">
          <button
            ref={leadButtonRef}
            onClick={() => setIsLeadDropdownOpen(!isLeadDropdownOpen)}
            className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
             {displayProject.lead?.avatarUrl ? (
                <div title={displayProject.lead.displayName}>
                   <Image
                    src={displayProject.lead.avatarUrl}
                    alt={displayProject.lead.displayName}
                    width={20}
                    height={20}
                    className="rounded-full w-5 h-5 object-cover"
                  />
                </div>
            ) : (
                <LeadSVGComponent color="#2563eb" />
            )}
            
            {displayProject.lead ? (displayProject.lead.displayName) : "Add Lead"}
          </button>
          <LeadDropdown
            isOpen={isLeadDropdownOpen}
            onClose={() => setIsLeadDropdownOpen(false)}
            selectedLead={displayProject.lead?.id || null}
            onSelectLead={(leadId) => handleFieldUpdate("lead", leadId)}
            buttonRef={leadButtonRef}
          />
        </div>

        {/* Members */}
        <span className="text-sm text-gray-600">Members</span>
        <div className="relative">
          <button
            ref={membersButtonRef}
            onClick={() => setIsMembersDropdownOpen(!isMembersDropdownOpen)}
            className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {(displayProject.assignees && displayProject.assignees.length > 0) ? (
                <div className="flex flex-wrap items-center gap-2">
                    {displayProject.assignees.map((member) => {
                        if (!member) return null;
                        return (
                            <div key={member.id} className="flex items-center gap-1.5">
                                {member.avatarUrl ? (
                                    <Image
                                        src={member.avatarUrl}
                                        alt={member.displayName}
                                        width={20}
                                        height={20}
                                        className="rounded-full w-5 h-5 object-cover"
                                    />
                                ) : (
                                    <div 
                                        className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-600 font-bold"
                                    >
                                        {member.displayName?.charAt(0) || "?"}
                                    </div>
                                )}
                                <span className="text-sm">{member.displayName}</span>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <MembersSVGComponent color="#2563eb" />
            )}
            
            {(!displayProject.assignees || displayProject.assignees.length === 0) && "Add Members"}
          </button>
          <MembersDropdown
            isOpen={isMembersDropdownOpen}
            onClose={() => setIsMembersDropdownOpen(false)}
            selectedMembers={localAssignees}
            onSelectMembers={(memberIds) => setLocalAssignees(memberIds)}
            buttonRef={membersButtonRef}
          />
        </div>

        {/* Dates */}
        <span className="text-sm text-gray-600">Dates</span>
        <div className="flex items-center gap-2 text-sm">
          <SimpleDatePicker
            value={displayProject.startDate}
            onDateChange={(date) => handleFieldUpdate("startDate", date)}
            placeholder="Start-Date"
          />
          <RightSVGComponent />
          <SimpleDatePicker
            value={displayProject.endDate || ""}
            onDateChange={(date) => handleFieldUpdate("endDate", date)}
            placeholder="End-Date"
          />
        </div>

        {/* Budget */}
        <span className="text-sm text-gray-600">Budgets</span>
        <EditableField
          value={displayProject.budget?.toString() || ""}
          onUpdate={(value) => handleFieldUpdate("budget", value)}
          placeholder="Add Budget"
        />

        {/* Team */}
        <span className="text-sm text-gray-600">Teams</span>
        <div className="relative">
          <button
            ref={teamButtonRef}
            onClick={() => setIsTeamDropdownOpen(!isTeamDropdownOpen)}
            className="text-sm flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {displayProject.team ? (
              <>
                {TeamIcon ? (
                     React.createElement(TeamIcon as React.FC<{ className?: string }>, { className: "w-5 h-5 text-blue-600" })
                ) : (teamOptions.find((opt) => opt.value === displayProject.team?.identifier || opt.value === displayProject.team?.name)?.icon) ? (
                      <Image
                        src={teamOptions.find((opt) => opt.value === displayProject.team?.identifier || opt.value === displayProject.team?.name)!.icon}
                        alt="Team"
                        width={20}
                        height={20}
                        className="rounded"
                      />
                ) : (
                    <OfficeBagSVGComponent color="#2563eb" />
                )}
                <span>{displayProject.team.name}</span>
              </>
            ) : (
              <>
                <OfficeBagSVGComponent color="#2563eb" />
                <span>Add Team</span>
              </>
            )}
          </button>
          <TeamDropdown
            isOpen={isTeamDropdownOpen}
            onClose={() => setIsTeamDropdownOpen(false)}
            selectedTeam={displayProject.team?.id || ""}
            onSelectTeam={(team) => handleFieldUpdate("team", team)}
            buttonRef={teamButtonRef}
          />
        </div>

        {/* Description */}
        <span className="text-sm text-gray-600">Description</span>
        <button
          onClick={() => setIsDescriptionModalOpen(true)}
          className="text-sm pl-2 text-gray-500 hover:text-gray-700 w-fit text-left cursor-pointer"
        >
            <SafeHtml 
                html={(!isHtmlEmpty(displayProject?.description) && displayProject.description) ? displayProject.description : "Add Description"} 
            />
        </button>
      </div>

      <RichTextEditorModal
        isOpen={isDescriptionModalOpen}
        onClose={() => setIsDescriptionModalOpen(false)}
        onSave={(content) => handleFieldUpdate("description", content)}
        initialContent={displayProject.description || ""}
        title="Edit Description"
        placeholder="Add Description"
      />
    </div>
  );
};

export default ProjectDetailsComponent;
