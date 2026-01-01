/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useMemo } from "react";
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

  const teamIconName = project?.team?.icon;
  const TeamIcon = useMemo(() => {
    if (!teamIconName) return null;
    return getTeamIcon(teamIconName);
  }, [teamIconName]);

  const handleFieldUpdate = async (field: string, value: any) => {
    if (!project) return;
    
    // Map internal field names to API field names
    let apiField = field;
    let apiValue = value;

    if (field === "status") {
      apiField = "statusId";
    } else if (field === "lead") {
      apiField = "leadId";
    } else if (field === "team") {
      apiField = "teamId";
    } else if (field === "budget") {
      apiValue = Number(value);
    }

    try {
      const res = await updateProject({ id: project.id, data: { [apiField]: apiValue } }).unwrap();
      if (res.success) {
        toast.success("Project updated successfully");
      } else {
        toast.error(res.message || "Failed to update project");
      }
    } catch (error: any) {
      console.error("Failed to update project", error);
      const errorMessage = error?.data?.message || error?.message || "Failed to update project";
      toast.error(errorMessage);
    }
  };

  if (!project) return null;

  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Project Header */}
      <ProjectHeader
        name={project.name}
        shortSummary={project.shortSummary || ""}
        icon={project.icon}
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
            {project.status ? (
              <>
                <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: project.status.color || "#9CA3AF" }}
                />
                <span>{project.status.name}</span>
              </>
            ) : (
              <span className="text-gray-500">Add Status</span>
            )}
          </button>
          <ProjectStatusDropdown
            isOpen={isStatusDropdownOpen}
            onClose={() => setIsStatusDropdownOpen(false)}
            selectedStatus={project.status?.id || ""}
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
            {project.priority ? (
              priorityOptions.find((opt) => opt.value === project.priority)?.label || project.priority
            ) : (
              <AiOutlineDash className="text-gray-900 w-5 h-5" />
            )}
          </button>
          <PriorityDropdown
            isOpen={isPriorityDropdownOpen}
            onClose={() => setIsPriorityDropdownOpen(false)}
            selectedPriority={project.priority}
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
             {project.lead?.avatarUrl ? (
                <div title={project.lead.displayName}>
                   <Image
                    src={project.lead.avatarUrl}
                    alt={project.lead.displayName}
                    width={20}
                    height={20}
                    className="rounded-full w-5 h-5 object-cover"
                  />
                </div>
            ) : (
                <LeadSVGComponent color="#2563eb" />
            )}
            
            {project.lead ? (project.lead.displayName) : "Add Lead"}
          </button>
          <LeadDropdown
            isOpen={isLeadDropdownOpen}
            onClose={() => setIsLeadDropdownOpen(false)}
            selectedLead={project.lead?.id || null}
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
           {project.assignees && project.assignees.length > 0 ? (
                <div className="flex items-center -space-x-1.5">
                    {project.assignees.slice(0, 3).map((member) => (
                        member.avatarUrl ? (
                            <Image
                                key={member.id}
                                src={member.avatarUrl}
                                alt={member.displayName}
                                title={member.displayName}
                                width={20}
                                height={20}
                                className="rounded-full w-5 h-5 border border-white object-cover"
                            />
                        ) : (
                             <div 
                                key={member.id}
                                title={member.displayName}
                                className="w-7 h-7 rounded-full bg-blue-100 border border-white flex items-center justify-center text-[10px] text-blue-600 font-bold"
                             >
                                {member.displayName?.charAt(0) || "?"}
                             </div>
                        )
                    ))}
                    {project.assignees.length > 3 && (
                        <div className="w-7 h-7 rounded-full bg-gray-100 border border-white flex items-center justify-center text-[10px] text-gray-600 font-bold">
                            +{project.assignees.length - 3}
                        </div>
                    )}
                </div>
           ) : (
                <MembersSVGComponent color="#2563eb" />
           )}
            
            {(!project.assignees || project.assignees.length === 0) && "Add Members"}
          </button>
          <MembersDropdown
            isOpen={isMembersDropdownOpen}
            onClose={() => setIsMembersDropdownOpen(false)}
            selectedMembers={project.assignees?.map((m) => m.id) || []}
            onSelectMembers={(memberIds) => handleFieldUpdate("assignees", memberIds)}
            buttonRef={membersButtonRef}
          />
        </div>

        {/* Dates */}
        <span className="text-sm text-gray-600">Dates</span>
        <div className="flex items-center gap-2 text-sm">
          <SimpleDatePicker
            value={project.startDate}
            onDateChange={(date) => handleFieldUpdate("startDate", date)}
            placeholder="Start-Date"
          />
          <RightSVGComponent />
          <SimpleDatePicker
            value={project.endDate || ""}
            onDateChange={(date) => handleFieldUpdate("endDate", date)}
            placeholder="End-Date"
          />
        </div>

        {/* Budget */}
        <span className="text-sm text-gray-600">Budgets</span>
        <EditableField
          value={project.budget?.toString() || ""}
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
            {project.team ? (
              <>
                {TeamIcon ? (
                     React.createElement(TeamIcon as React.FC<{ className?: string }>, { className: "w-5 h-5 text-blue-600" })
                ) : (teamOptions.find((opt) => opt.value === project.team?.identifier || opt.value === project.team?.name)?.icon) ? (
                      <Image
                        src={teamOptions.find((opt) => opt.value === project.team?.identifier || opt.value === project.team?.name)!.icon}
                        alt="Team"
                        width={20}
                        height={20}
                        className="rounded"
                      />
                ) : (
                    <OfficeBagSVGComponent color="#2563eb" />
                )}
                <span>{project.team.name}</span>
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
            selectedTeam={project.team?.id || ""}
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
          <SafeHtml html={project.description || "Add Description"} />
        </button>
      </div>

      <RichTextEditorModal
        isOpen={isDescriptionModalOpen}
        onClose={() => setIsDescriptionModalOpen(false)}
        onSave={(content) => handleFieldUpdate("description", content)}
        initialContent={project.description || ""}
        title="Edit Description"
        placeholder="Add Description"
      />
    </div>
  );
};

export default ProjectDetailsComponent;
