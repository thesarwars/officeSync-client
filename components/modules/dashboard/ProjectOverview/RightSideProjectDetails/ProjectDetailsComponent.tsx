"use client";
import React, { useState, useRef, useMemo } from "react";
import Image from "next/image";
import { AiOutlineDash } from "react-icons/ai";
import RightSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Right";
import LeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Lead";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";
import MembersSVGComponent from "@/public/assets/dashboard-svg/Members";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";

// Components
import ProjectHeader from "./ProjectDetails/components/ProjectHeader";
import EditableField from "@/components/shared/DetailsOverview/EditableField";
import SimpleDatePicker from "../../../../shared/DetailsOverview/SimpleDatePicker";
import RichTextEditorModal from "@/components/shared/DetailsOverview/RichTextEditorModal";
import DetailRow from "@/components/shared/DetailsOverview/DetailRow";
import ProjectStatusDropdown from "@/components/shared/Dropdown/ProjectStatusDropdown";
import PriorityDropdown from "@/components/shared/Dropdown/PriorityDropdown";
import LeadDropdown from "@/components/shared/Dropdown/LeadDropdown";
import TeamDropdown from "@/components/shared/Dropdown/TeamDropDown";
import MembersDropdown from "@/components/shared/Dropdown/MembersDropdown";
import LabelDropdown from "@/components/shared/Dropdown/LabelDropdown";
import SafeHtml from "@/components/shared/SafeHtml";

// Constants & Utilities
import { priorityOptions } from "./constants";
import { teamOptions } from "@/components/shared/Teams/constants";
import { useUpdateProjectMutation } from "@/lib/api/projectsApi";
import { Project, ActiveLabel } from "@/types/projects/Projects";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";

// Hooks
import { useDetailsState } from "@/hooks/useDetailsState";

interface ProjectDetailsComponentProps {
  project?: Project;
}

const ProjectDetailsComponent = ({ project }: ProjectDetailsComponentProps) => {
 
  const [updateProject] = useUpdateProjectMutation();
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);

  // Dropdown states
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
  const [isLeadDropdownOpen, setIsLeadDropdownOpen] = useState(false);
  const [isMembersDropdownOpen, setIsMembersDropdownOpen] = useState(false);
  const [isTeamDropdownOpen, setIsTeamDropdownOpen] = useState(false);
  const [isLabelDropdownOpen, setIsLabelDropdownOpen] = useState(false);

  // Button refs
  const statusButtonRef = useRef<HTMLButtonElement>(null);
  const priorityButtonRef = useRef<HTMLButtonElement>(null);
  const leadButtonRef = useRef<HTMLButtonElement>(null);
  const membersButtonRef = useRef<HTMLButtonElement>(null);
  const teamButtonRef = useRef<HTMLButtonElement>(null);
  const labelButtonRef = useRef<HTMLButtonElement>(null);

  const {
    displayData: displayProject,
    handleFieldUpdate,
    localAssignees,
    pendingFields
  } = useDetailsState<Project>({
    entity: project,
    updateMutation: updateProject,
    entityType: "project"
  });

  const teamIconName = displayProject?.team?.icon;
  const TeamIcon = useMemo(() => {
    if (!teamIconName) return null;
    return getTeamIcon(teamIconName);
  }, [teamIconName]);

  if (!displayProject) return null;

  return (
    <div className="px-4 pb-4 space-y-4">
      <ProjectHeader
        name={displayProject?.name}
        shortSummary={displayProject?.shortSummary || ""}
        icon={displayProject?.icon}
        onUpdate={handleFieldUpdate}
      />

      <div className="grid grid-cols-[120px_1fr] gap-y-4 gap-x-2 md:gap-x-3 lg:gap-x-4 items-center">
        {/* Status */}
        <DetailRow label="Status" className="relative">
          <button
            ref={statusButtonRef}
            onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
            className="text-sm font-medium flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {displayProject?.status ? (
              <>
                <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: displayProject?.status?.color || "#9CA3AF" }}
                />
                <span>{displayProject?.status?.name}</span>
              </>
            ) : (
              <span className="text-gray-500">Add Status</span>
            )}
          </button>
          <ProjectStatusDropdown
            isOpen={isStatusDropdownOpen}
            onClose={() => setIsStatusDropdownOpen(false)}
            selectedStatus={displayProject?.status?.id || ""}
            onSelectStatus={(status) => handleFieldUpdate("status", status)}
            buttonRef={statusButtonRef}
          />
        </DetailRow>

        {/* Priority */}
        <DetailRow label="Priority" className="relative">
          <button
            ref={priorityButtonRef}
            onClick={() => setIsPriorityDropdownOpen(!isPriorityDropdownOpen)}
            className="text-sm text-gray-900 flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {displayProject?.priority ? (
              priorityOptions.find((opt) => opt.value === displayProject?.priority)?.label || displayProject?.priority
            ) : (
              <AiOutlineDash className="text-gray-900 w-5 h-5" />
            )}
          </button>
          <PriorityDropdown
            isOpen={isPriorityDropdownOpen}
            onClose={() => setIsPriorityDropdownOpen(false)}
            selectedPriority={displayProject?.priority}
            onSelectPriority={(priority) => handleFieldUpdate("priority", priority)}
            buttonRef={priorityButtonRef}
          />
        </DetailRow>

        {/* Lead */}
        <DetailRow label="Lead" className="relative">
          <button
            ref={leadButtonRef}
            onClick={() => setIsLeadDropdownOpen(!isLeadDropdownOpen)}
            className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
             {displayProject?.lead?.avatarUrl ? (
                <div title={displayProject?.lead?.displayName}>
                   <Image
                    src={displayProject?.lead?.avatarUrl}
                    alt={displayProject?.lead?.displayName}
                    width={20}
                    height={20}
                    className="rounded-full w-5 h-5 object-cover"
                  />
                </div>
            ) : (
                <LeadSVGComponent color="#2563eb" />
            )}
            {displayProject.lead ? displayProject.lead.displayName : "Add Lead"}
          </button>
          <LeadDropdown
            isOpen={isLeadDropdownOpen}
            onClose={() => setIsLeadDropdownOpen(false)}
            selectedLead={displayProject?.lead?.id || null}
            onSelectLead={(leadId) => handleFieldUpdate("lead", leadId)}
            buttonRef={leadButtonRef}
          />
        </DetailRow>

        {/* Members */}
        <DetailRow label="Members" className="relative">
          <button
            ref={membersButtonRef}
            onClick={() => setIsMembersDropdownOpen(!isMembersDropdownOpen)}
            className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {(displayProject?.assignees && displayProject?.assignees?.length > 0) ? (
                <div className="flex flex-wrap items-center gap-2">
                    {displayProject?.assignees?.slice(0, 3).map((member) => {
                        if (!member) return null;
                        return (
                            <div key={member?.id} className="flex items-center gap-1.5">
                                {member?.avatarUrl ? (
                                    <Image
                                        src={member?.avatarUrl}
                                        alt={member?.displayName}
                                        width={20}
                                        height={20}
                                        className="rounded-full w-5 h-5 object-cover"
                                    />
                                ) : (
                                    <div 
                                        className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-600 font-bold"
                                    >
                                        {member?.displayName?.charAt(0) || "?"}
                                    </div>
                                )}
                                <span className="text-sm">{member?.displayName}</span>
                            </div>
                        );
                    })}
                    {displayProject?.assignees?.length > 3 && (
                        <span className="text-xs text-gray-500">+{displayProject?.assignees?.length - 3} more</span>
                    )}
                </div>
            ) : (
                <MembersSVGComponent color="#2563eb" />
            )}
            {(!displayProject?.assignees || displayProject?.assignees.length === 0) && "Add Members"}
          </button>
          <MembersDropdown
            isOpen={isMembersDropdownOpen}
            onClose={() => setIsMembersDropdownOpen(false)}
            selectedMembers={localAssignees}
            onSelectMembers={(memberIds) => handleFieldUpdate("assignees", memberIds)}
            buttonRef={membersButtonRef}
            isPending={pendingFields.has('assignees')}
          />
        </DetailRow>

        {/* Dates */}
        <DetailRow label="Dates" className="flex items-center gap-2 text-sm">
          <SimpleDatePicker
            value={displayProject?.startDate}
            onDateChange={(date) => { handleFieldUpdate("startDate", date); }}
            placeholder="Start-Date"
          />
          <RightSVGComponent />
          <SimpleDatePicker
            value={displayProject?.endDate || ""}
            onDateChange={(date) => { handleFieldUpdate("endDate", date); }}
            placeholder="End-Date"
          />
        </DetailRow>

        {/* Budget */}
        <DetailRow label="Budgets">
          <EditableField
            value={displayProject.budget?.toString() || ""}
            onUpdate={(value) => handleFieldUpdate("budget", value)}
            placeholder="Add Budget"
            prefix="$"
          />
        </DetailRow>

        {/* Team */}
        <DetailRow label="Teams" className="relative">
          <button
            ref={teamButtonRef}
            onClick={() => setIsTeamDropdownOpen(!isTeamDropdownOpen)}
            className="text-sm flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
            {displayProject.team ? (
              <>
                {TeamIcon ? (
                     React.createElement(TeamIcon as React.FC<{ className?: string }>, { className: "w-5 h-5 text-blue-600" })
                ) : (teamOptions?.find((opt) => opt.value === displayProject?.team?.identifier || opt.value === displayProject?.team?.name)?.icon) ? (
                      <Image
                        src={teamOptions?.find((opt) => opt.value === displayProject?.team?.identifier || opt.value === displayProject?.team?.name)!.icon}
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
        </DetailRow>

        {/* Label */}
        <DetailRow label="Label">
          <button
            ref={labelButtonRef}
            onClick={() => setIsLabelDropdownOpen(!isLabelDropdownOpen)}
            className="flex flex-wrap items-center gap-2 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
          >
              <div className="flex flex-wrap items-center gap-2">
                {(displayProject?.activeLabels && displayProject?.activeLabels?.length > 0) ? (
                  displayProject?.activeLabels?.map((label: ActiveLabel) => (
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
            selectedLabels={displayProject?.activeLabels?.map((l: ActiveLabel) => l.id) || []}
            onSelectLabels={(values: string[]) => {
              handleFieldUpdate("labels", values);
            }}
            buttonRef={labelButtonRef}
            isPending={pendingFields.has('labels')}
            type="project"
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
                  html={(!isHtmlEmpty(displayProject?.description) && displayProject?.description) ? displayProject?.description : "Add Description"} 
              />
            </div>
          </button>
        </DetailRow>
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
