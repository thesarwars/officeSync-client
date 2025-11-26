/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import Image from "next/image";
import { AiOutlineDash } from "react-icons/ai";
import RightSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Right";
import LeadSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Lead";
import OfficeBagSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/OfficeBag";

// Components
import ProjectHeader from "./ProjectDetails/components/ProjectHeader";
import DropdownField from "../../../../shared/DetailsOverview/DropdownField";
import EditableField from "./ProjectDetails/components/EditableField";
import MembersSelector from "./ProjectDetails/components/MembersSelector";
import SimpleDatePicker from "../../../../shared/DetailsOverview/SimpleDatePicker";
import RichTextEditorModal from "./ProjectDetails/components/RichTextEditorModal";

// Constants
import {
  statusOptions,
  priorityOptions,
  teamOptions,
  leadOptions,
  memberOptions,
  mockProjectData,
} from "./constants";

const ProjectDetailsComponent = () => {
  const [project, setProject] = useState(mockProjectData);
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);

  const handleFieldUpdate = (field: string, value: any) => {
    setProject((prev) => ({ ...prev, [field]: value }));
    // Here you would call your updateProject API
    // updateProject({ [field]: value });
  };

  const getStatusIcon = (statusValue: string) => {
    const option = statusOptions.find((opt) => opt.value === statusValue);
    return option ? React.createElement(option.component) : null;
  };

  return (
    <div className="px-4 pb-4 space-y-4">
      {/* Project Header */}
      <ProjectHeader
        name={project.name}
        shortDescription={project.shortDescription}
        onUpdate={handleFieldUpdate}
      />

      {/* Grid Layout for aligned fields */}
      <div className="grid grid-cols-[120px_1fr] gap-y-4 gap-x-4">
        {/* Status */}
        <span className="text-sm text-gray-600">Status</span>
        <DropdownField
          value={project.status}
          options={statusOptions.map((opt) => ({
            value: opt.value,
            label: opt.label,
            component: opt.component,
          }))}
          onSelect={(value) => handleFieldUpdate("status", value)}
          renderButton={(value) => (
            <button className="text-sm font-medium flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1">
              {getStatusIcon(value)}
              {statusOptions.find((opt) => opt.value === value)?.label ||
                "On Track"}
            </button>
          )}
        />

        {/* Priority */}
        <span className="text-sm text-gray-600">Priority</span>
        <DropdownField
          value={project.priority}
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

        {/* Lead */}
        <span className="text-sm text-gray-600">Lead</span>
        <DropdownField
          value={project.lead}
          options={leadOptions.map((lead) => ({
            value: lead,
            label: lead.name,
            icon: (
              <Image
                src={lead.avatar}
                alt={lead.name}
                width={20}
                height={20}
                className="rounded-full"
              />
            ),
          }))}
          onSelect={(value) => handleFieldUpdate("lead", value)}
          renderButton={(value) => (
            <button className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1">
              <LeadSVGComponent color="#2563eb" />
              {value ? value.name : "Add Leads"}
            </button>
          )}
        />

        {/* Members */}
        <span className="text-sm text-gray-600">Members</span>
        <MembersSelector
          selectedMembers={project.members}
          availableMembers={memberOptions}
          onMembersChange={(members) => handleFieldUpdate("members", members)}
        />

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
            value={project.endDate}
            onDateChange={(date) => handleFieldUpdate("endDate", date)}
            placeholder="End-Date"
          />
        </div>

        {/* Budget */}
        <span className="text-sm text-gray-600">Budgets</span>
        <EditableField
          value={project.budget}
          onUpdate={(value) => handleFieldUpdate("budget", value)}
          placeholder="Add Budget"
        />

        {/* Team */}
        <span className="text-sm text-gray-600">Teams</span>
        <DropdownField
          value={project.team}
          options={teamOptions}
          onSelect={(value) => handleFieldUpdate("team", value)}
          renderButton={(value) => (
            <button className="text-sm flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1">
              <OfficeBagSVGComponent color="#2563eb" />
              {value
                ? teamOptions.find((opt) => opt.value === value)?.label
                : "Add Team"}
            </button>
          )}
        />

        {/* Description */}
        <span className="text-sm text-gray-600">Description</span>
        <button
          onClick={() => setIsDescriptionModalOpen(true)}
          className="text-sm pl-2 text-gray-500 hover:text-gray-700 w-fit text-left cursor-pointer"
        >
          {project.description || "Add Description"}
        </button>
      </div>

      <RichTextEditorModal
        isOpen={isDescriptionModalOpen}
        onClose={() => setIsDescriptionModalOpen(false)}
        onSave={(content) => handleFieldUpdate("description", content)}
        initialContent={project.description}
        title="Edit Description"
        placeholder="Add Description"
      />
    </div>
  );
};

export default ProjectDetailsComponent;
