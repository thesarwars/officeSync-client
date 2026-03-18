/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Image from "next/image";

import DefaultAssignSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/DefaultAssignIcon";
// import AttachSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Attach";
import LabelSelectSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/LabelSelect";

import SimpleDatePicker from "@/components/shared/DetailsOverview/SimpleDatePicker";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { AiOutlineDash } from "react-icons/ai";
import {
  CreateSubtaskFormProps,
} from "@/types/subtask/Subtask";
import TaskStatusDropdown from "@/components/shared/Dropdown/TaskStatusDropdown";
import PriorityDropdown from "@/components/shared/Dropdown/PriorityDropdown";
import AssigneeDropdown from "@/components/shared/Dropdown/AssigneeDropdown";
import LabelDropdown from "@/components/shared/Dropdown/LabelDropdown";
import { EditorContent } from "@tiptap/react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import ReuseableTipTapEditorToolbar from "@/components/shared/ReuseableTipTapEditorToolbar";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";
import { useGetTaskStatusesQuery, useGetTaskLabelsQuery } from "@/lib/api/settingsApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { createPortal } from "react-dom";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";
import { formatToISOWithCurrentTime } from "@/lib/utils/dateUtils";

const CreateSubtaskForm = ({
  onSubmit,
  onClose,
  isCreating,
  task,
}: CreateSubtaskFormProps) => {
  const { register, handleSubmit, setValue, control } = useForm({
    defaultValues: {
      title: "",
      summary: "",
      status: "",
      priority: "medium",
      assignees: [] as string[],
      labelIds: [] as string[],
      startDate: null as string | null,
      endDate: null as string | null,
      files: [] as File[],
    },
  });

  const { data: statusesData, isLoading: isLoadingStatuses } = useGetTaskStatusesQuery(undefined);
  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

  const { data: membersData, isLoading: isLoadingMembers } = useGetMembersQuery(undefined);
  const members = useMemo(() => membersData?.data || [], [membersData]);

  const { data: labelsData, isLoading: isLoadingLabels } = useGetTaskLabelsQuery(undefined);
  const labels = useMemo(() => labelsData?.data || [], [labelsData]);

  const isLoadingData = isLoadingStatuses || isLoadingMembers || isLoadingLabels;

  // Consolidate watch calls to reduce hook overhead
  const [
    currentStatus,
    currentPriority,
    currentAssignees,
    currentLabelIds,
    currentStartDate,
    currentEndDate
  ] = useWatch({ 
    control, 
    name: ["status", "priority", "assignees", "labelIds", "startDate", "endDate"] 
  });

  // Set default status once data is loaded
  useEffect(() => {
    if (statuses.length > 0 && !currentStatus) {
      setValue("status", statuses[0].id);
    }
  }, [statuses, currentStatus, setValue]);

  // Dropdown state management
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [isAssigneeOpen, setIsAssigneeOpen] = useState(false);
  const [isLabelOpen, setIsLabelOpen] = useState(false);

  // Refs for dropdown buttons
  const statusButtonRef = useRef<HTMLButtonElement>(null);
  const priorityButtonRef = useRef<HTMLButtonElement>(null);
  const assigneeButtonRef = useRef<HTMLButtonElement>(null);
  const labelButtonRef = useRef<HTMLButtonElement>(null);

  const handleEditorUpdate = useCallback((content: string) => {
    setValue("summary", content);
  }, [setValue]);

  const editor = useTipTapEditor({
    initialContent: "",
    onUpdate: handleEditorUpdate,
    minHeight: "100px",
    maxHeight: "150px",
    placeholder: "Add a short summary",
  });

  const onSubmitHandler = useCallback(async (data: any) => {
    const mappedData = {
      name: data?.title || null,
      shortSummary: isHtmlEmpty(data?.summary) ? "" : data?.summary,
      statusId: data?.status || null,
      assignees: data?.assignees || [],
      priority: data?.priority || null,
      labelIds: data?.labelIds || [],
      startDate: formatToISOWithCurrentTime(data.startDate) || null,
      endDate: formatToISOWithCurrentTime(data.endDate) || null,
    };
    await onSubmit(mappedData);
  }, [onSubmit]);

  const handleCreateClick = () => {
    handleSubmit(onSubmitHandler)();
  };

  // Optimized status lookups with memoized Map
  const statusMap = useMemo(() => {
    const map = new Map<string, { name: string; color: string }>();
    statuses.forEach((s: any) => {
      map.set(s.id, { name: s.name, color: s.color });
    });
    return map;
  }, [statuses]);

  const getStatusColor = (statusId: string) => {
    return statusMap.get(statusId)?.color || "#a3e634";
  };

  const getStatusName = (statusId: string) => {
    return statusMap.get(statusId)?.name || statusId;
  };

  const icon = task.project?.icon;
  const teamIcon = task.team?.icon;

  const ProjectIcon = useMemo(() => {
    if (!icon) return null;
    return getLibraryIcon(icon);
  }, [icon]);

  const TeamIcon = useMemo(() => {
    if (!teamIcon) return null;
    return getTeamIcon(teamIcon);
  }, [teamIcon]);

  const selectedMembers = useMemo(() => 
    members.filter((m: any) => currentAssignees?.includes(m.id)),
    [members, currentAssignees]
  );

  const selectedLabelData = useMemo(() => 
    labels.filter((l: any) => currentLabelIds.includes(l.id)),
    [labels, currentLabelIds]
  );


  // Stable handles for dropdowns (no useCallback needed since children are not memoized)
  const handleToggleStatus = () => setIsStatusOpen(prev => !prev);
  const handleCloseStatus = () => setIsStatusOpen(false);
  const handleSelectStatus = (status: string) => setValue("status", status);

  const handleTogglePriority = () => setIsPriorityOpen(prev => !prev);
  const handleClosePriority = () => setIsPriorityOpen(false);
  const handleSelectPriority = (priority: string) => setValue("priority", priority);

  const handleToggleAssignee = () => setIsAssigneeOpen(prev => !prev);
  const handleCloseAssignee = () => setIsAssigneeOpen(false);
  const handleSelectAssignees = (assigneeIds: string[]) => {
    setValue("assignees", assigneeIds);
  };

  const handleToggleLabel = () => setIsLabelOpen(prev => !prev);
  const handleCloseLabel = () => setIsLabelOpen(false);
  const handleSelectLabels = (labels: string[]) => setValue("labelIds", labels);

  const handleStartDateChange = (date: string | null) => setValue("startDate", date);
  const handleEndDateChange = (date: string | null) => setValue("endDate", date);

  const formContent = (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 backdrop-blur-sm p-2 sm:p-4">
      <div
        className="bg-white border border-gray-200 rounded-lg w-full max-w-[95vw] sm:max-w-[600px] md:max-w-[720px] lg:max-w-[800px] max-h-[95vh] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Toolbar Header */}
        <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 p-3 sm:p-4 border-b border-gray-100 overflow-x-auto scrollbar-hide shrink-0">
          {/* Status Dropdown */}
          <button
            ref={statusButtonRef}
            onClick={handleToggleStatus}
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-gray-50 text-gray-950 text-[10px] sm:text-xs md:text-sm whitespace-nowrap shrink-0"
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: getStatusColor(currentStatus) }}
            ></span>
            {getStatusName(currentStatus)}
          </button>
          <TaskStatusDropdown
            isOpen={isStatusOpen}
            onClose={handleCloseStatus}
            selectedStatus={currentStatus}
            onSelectStatus={handleSelectStatus}
            buttonRef={statusButtonRef}
          />

          {task?.team && (
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-700 bg-gray-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg whitespace-nowrap shrink-0">
              {TeamIcon && React.createElement(TeamIcon, { className: "w-6 h-6 text-gray-700" })}
              <span>{task.team.name}</span>
            </div>
          )}

          {task?.project && (
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-700 bg-gray-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg whitespace-nowrap shrink-0">
              {ProjectIcon && React.createElement(ProjectIcon, { className: "w-6 h-6 text-gray-700" })}
              <span>{task.project.name}</span>
            </div>
          )}
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 relative">
          {isLoadingData && (
            <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center rounded-lg">
              <LoadingSpinner />
            </div>
          )}
          <input
            type="text"
            placeholder="Enter task title"
            {...register("title", { required: true })}
            className="w-full text-base sm:text-lg font-medium text-gray-800 placeholder-gray-400 bg-transparent focus:border-blue-600 outline-none border-b border-gray-100 pb-2"
          />

          {/* TipTap Editor for Summary */}
          <div className="w-full rounded-lg border border-gray-200 flex flex-col">
            {/* Toolbar */}
            {editor && <ReuseableTipTapEditorToolbar editor={editor} />}

            {/* Editor Body */}
            <div className="min-h-[100px] max-h-[150px] p-3.5 overflow-hidden">
              {editor && <EditorContent editor={editor} />}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="p-3 sm:p-4 border-t border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide pb-1 sm:pb-0">
            {/* Priority Dropdown */}
            <button
              ref={priorityButtonRef}
              onClick={handleTogglePriority}
              className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg bg-gray-50 flex items-center justify-center gap-1.5 shrink-0"
            >
              {currentPriority ? (
                <span className="text-xs sm:text-sm text-gray-700 capitalize">
                  {currentPriority}
                </span>
              ) : (
                <AiOutlineDash className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
            <PriorityDropdown
              isOpen={isPriorityOpen}
              onClose={handleClosePriority}
              selectedPriority={currentPriority}
              onSelectPriority={handleSelectPriority}
              buttonRef={priorityButtonRef}
            />

            {/* Assign Dropdown */}
            <button
              ref={assigneeButtonRef}
              onClick={handleToggleAssignee}
              className="p-1.5 hover:bg-gray-200 bg-gray-50 rounded-lg shrink-0 flex items-center gap-1.5 min-h-[32px]"
            >
              {selectedMembers?.length > 0 ? (
                <div className="flex items-center -space-x-2">
                  {selectedMembers?.map((member: any, idx: number) => (
                    <div key={member?.id} className="relative" style={{ zIndex: selectedMembers?.length - idx }}>
                      {member?.avatarUrl ? (
                        <Image
                          src={member?.avatarUrl}
                          alt={member?.displayName}
                          width={24}
                          height={24}
                          className="rounded-full border-2 border-white"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px] border-2 border-white">
                          {member?.displayName?.slice(0, 1)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <DefaultAssignSVGComponent color="#18181a" className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
            </button>
            <AssigneeDropdown
              isOpen={isAssigneeOpen}
              onClose={handleCloseAssignee}
              selectedAssignees={currentAssignees || []}
              onSelectAssignees={handleSelectAssignees}
              buttonRef={assigneeButtonRef}
            />

            {/* Label Dropdown */}
            <button
              ref={labelButtonRef}
              onClick={handleToggleLabel}
              className="p-1.5 hover:bg-gray-200 bg-gray-50 rounded-lg shrink-0 flex items-center gap-1.5 min-h-[32px]"
            >
                {selectedLabelData?.length > 0 ? (
                  <div className="flex items-center -space-x-1">
                    {selectedLabelData?.map((label: any, idx: number) => {
                      const Icon = label?.icon ? getLibraryIcon(label?.icon) : null;
                      return (
                        <div 
                          key={idx}
                          className="w-6 h-6 rounded flex items-center justify-center bg-white border border-gray-100 shadow-sm"
                          style={{ zIndex: selectedLabelData?.length - idx }}
                          title={label.name}
                        >
                          {Icon ? (
                            React.createElement(Icon, {
                              className: "w-3.5 h-3.5",
                              style: { color: label.color }
                            })
                          ) : (
                            <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: label?.color }} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                <LabelSelectSVGComponent className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
            </button>
            <LabelDropdown
              isOpen={isLabelOpen}
              onClose={handleCloseLabel}
              selectedLabels={currentLabelIds}
              onSelectLabels={handleSelectLabels}
              buttonRef={labelButtonRef}
            />

            <SimpleDatePicker
              value={currentStartDate}
              onDateChange={handleStartDateChange}
              placeholder="Start Date"
              className="text-[10px] sm:text-xs md:text-sm text-gray-700 bg-gray-50 hover:bg-gray-200 rounded-lg px-2 sm:px-3 py-1 sm:py-[5px] whitespace-nowrap shrink-0"
            />

            <SimpleDatePicker
              value={currentEndDate}
              onDateChange={handleEndDateChange}
              placeholder="End Date"
              className="text-[10px] sm:text-xs md:text-sm text-gray-700 bg-gray-50 hover:bg-gray-200 rounded-lg px-2 sm:px-3 py-1 sm:py-[5px] whitespace-nowrap shrink-0"
            />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isCreating}
              className="px-3 sm:px-4 py-1.5 sm:py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateClick}
              disabled={isCreating}
              className="px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-xs sm:text-sm font-medium whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isCreating ? (
                <>
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                "Create"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(formContent, document.body) : null;
};

export default CreateSubtaskForm;
