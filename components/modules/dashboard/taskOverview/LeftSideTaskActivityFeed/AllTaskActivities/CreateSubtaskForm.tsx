/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Image from "next/image";

import DefaultAssignSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/DefaultAssignIcon";
// import AttachSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Attach";
import LabelSelectSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/LabelSelect";

import SimpleDatePicker from "@/components/shared/DetailsOverview/SimpleDatePicker";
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
import { priorityOptions, memberOptions, labelOptions } from "@/components/shared/Teams/constants";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";

const CreateSubtaskForm: React.FC<CreateSubtaskFormProps> = ({
  onSubmit,
  onClose,
  isCreating,
  task,
}) => {
  const { register, handleSubmit, setValue, control } = useForm({
    defaultValues: {
      title: "",
      summary: "",
      status: "To-do",
      priority: "",
      assignee: null as number | null,
      label: "",
      startDate: null as string | null,
      endDate: null as string | null,
      files: [] as File[],
    },
  });

  // const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const currentStatus = useWatch({ control, name: "status" });
  const currentPriority = useWatch({ control, name: "priority" });
  const currentAssignee = useWatch({ control, name: "assignee" });
  const currentLabel = useWatch({ control, name: "label" });
  const currentStartDate = useWatch({ control, name: "startDate" });
  const currentEndDate = useWatch({ control, name: "endDate" });

  // Dropdown state management
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [isAssigneeOpen, setIsAssigneeOpen] = useState(false);
  const [isLabelOpen, setIsLabelOpen] = useState(false);

  // Refs for dropdown buttons
  const statusButtonRef = React.useRef<HTMLButtonElement>(null);
  const priorityButtonRef = React.useRef<HTMLButtonElement>(null);
  const assigneeButtonRef = React.useRef<HTMLButtonElement>(null);
  const labelButtonRef = React.useRef<HTMLButtonElement>(null);

  const editor = useTipTapEditor({
    initialContent: "",
    onUpdate: (content) => {
      setValue("summary", content);
    },
    minHeight: "100px",
    maxHeight: "150px",
    placeholder: "Add a short summary",
  });

  /* 
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newFiles = [...attachedFiles, ...files];
    setAttachedFiles(newFiles);
    setValue("files", newFiles as any);
  };

  const removeFile = (index: number) => {
    const newFiles = attachedFiles.filter((_, i) => i !== index);
    setAttachedFiles(newFiles);
    setValue("files", newFiles as any);
  };
  */

  const onSubmitHandler = (data: any) => {
    console.log("Create Subtask Data:", {
      ...data,
      // files: attachedFiles,
    });
    onSubmit({ ...data, files: [] }); // Sending empty array while file upload is disabled
    onClose();
  };

  const handleCreateClick = () => {
    handleSubmit(onSubmitHandler)();
  };

  // Helper function to get status color
  const getStatusColor = (statusName: string) => {
    const statusColors: Record<string, string> = {
      "To-do": "#a3e634",
      "In Progress": "#3b82f6",
      "Done": "#10b981",
      "Blocked": "#ef4444",
    };
    return statusColors[statusName] || "#a3e634";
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

  return (
    <div className="w-full overflow-x-auto">
      <div
        className="border border-gray-200 mx-3 sm:mx-4 my-4 sm:my-5 rounded-lg min-w-[600px]"
      >
        {/* Toolbar Header */}
        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 p-3 sm:p-4 overflow-x-auto scrollbar-hide">
          {/* Status Dropdown */}
          <button
            ref={statusButtonRef}
            onClick={() => setIsStatusOpen(!isStatusOpen)}
            className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-gray-50 text-gray-950 text-xs sm:text-sm whitespace-nowrap shrink-0"
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: getStatusColor(currentStatus) }}
            ></span>
            {currentStatus || "To-do"}
          </button>
          <TaskStatusDropdown
            isOpen={isStatusOpen}
            onClose={() => setIsStatusOpen(false)}
            selectedStatus={currentStatus}
            onSelectStatus={(status) => setValue("status", status)}
            buttonRef={statusButtonRef}
          />

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-700 bg-gray-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg whitespace-nowrap shrink-0">
          {TeamIcon ? (
                       React.createElement(TeamIcon, { className: "w-6 h-6 text-gray-700" })
                    ):(
                        <div className="w-6 h-6 bg-gray-200 rounded" />
                    )}
            <span>{task.team?.name}</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-700 bg-gray-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg whitespace-nowrap shrink-0">
          {ProjectIcon ? (
                       React.createElement(ProjectIcon, { className: "w-6 h-6 text-gray-700" })
                    ):(
                        <div className="w-6 h-6 bg-gray-200 rounded" />
                    )}
            <span>{task.project?.name}</span>
          </div>
        </div>

        {/* Body Content */}
        <div className="px-3 sm:px-4 space-y-3 pb-3 sm:pb-4">
          <input
            type="text"
            placeholder="Enter task title"
            {...register("title", { required: true })}
            className="w-full text-sm sm:text-base text-gray-800 placeholder-gray-500 bg-transparent focus:border-blue-600 outline-none border-b border-gray-300 pb-2"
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

        <hr className="text-gray-200" />

        {/* File Attachments Preview */}
        {/* {attachedFiles.length > 0 && (
          <div className="px-3 sm:px-4 mt-3 flex flex-wrap gap-2">
            {attachedFiles.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 bg-gray-100 px-2 sm:px-3 py-1 rounded text-xs sm:text-sm"
              >
                <span className="text-gray-700 truncate max-w-[100px] sm:max-w-[150px]">
                  {file.name}
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )} */}

        {/* Bottom Bar */}
        <div className="px-3 sm:px-4 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide">
            {/* Priority Dropdown */}
            <button
              ref={priorityButtonRef}
              onClick={() => setIsPriorityOpen(!isPriorityOpen)}
              className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg bg-gray-50 flex items-center justify-center gap-1.5 shrink-0"
            >
              {currentPriority ? (
                <span className="text-xs sm:text-sm text-gray-700">
                  {priorityOptions.find((opt) => opt.value === currentPriority)?.label}
                </span>
              ) : (
                <AiOutlineDash className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
            <PriorityDropdown
              isOpen={isPriorityOpen}
              onClose={() => setIsPriorityOpen(false)}
              selectedPriority={currentPriority}
              onSelectPriority={(priority) => setValue("priority", priority)}
              buttonRef={priorityButtonRef}
            />

            {/* Assign Dropdown */}
            <button
              ref={assigneeButtonRef}
              onClick={() => setIsAssigneeOpen(!isAssigneeOpen)}
              className="p-1.5 hover:bg-gray-200 bg-gray-50 rounded-lg shrink-0 flex items-center gap-1.5"
            >
              {currentAssignee ? (
                <>
                  {memberOptions.find((m) => m.id === currentAssignee)?.avatar && (
                    <Image
                      src={memberOptions.find((m) => m.id === currentAssignee)!.avatar}
                      alt="Assignee"
                      width={20}
                      height={20}
                      className="rounded-full"
                    />
                  )}
                  <span className="text-xs sm:text-sm text-gray-700">
                    {memberOptions.find((m) => m.id === currentAssignee)?.name}
                  </span>
                </>
              ) : (
                <DefaultAssignSVGComponent color="#18181a" className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
            </button>
            <AssigneeDropdown
              isOpen={isAssigneeOpen}
              onClose={() => setIsAssigneeOpen(false)}
              selectedAssignees={currentAssignee ? [currentAssignee.toString()] : []}
              onSelectAssignees={(assigneeIds: string[]) => setValue("assignee", assigneeIds.length > 0 ? parseInt(assigneeIds[0]) : null)}
              buttonRef={assigneeButtonRef}
            />

            {/* Label Dropdown */}
            <button
              ref={labelButtonRef}
              onClick={() => setIsLabelOpen(!isLabelOpen)}
              className="p-1.5 hover:bg-gray-200 bg-gray-50 rounded-lg shrink-0 flex items-center gap-1.5"
            >
              {currentLabel ? (
                <>
                  {labelOptions.find((l) => l.value === currentLabel)?.icon && (
                    <Image
                      src={labelOptions.find((l) => l.value === currentLabel)!.icon}
                      alt="Label"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                  )}
                  <span className="text-xs sm:text-sm text-gray-700">
                    {labelOptions.find((l) => l.value === currentLabel)?.label}
                  </span>
                </>
              ) : (
                <LabelSelectSVGComponent className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
            </button>
            <LabelDropdown
              isOpen={isLabelOpen}
              onClose={() => setIsLabelOpen(false)}
              selectedLabel={currentLabel}
              onSelectLabel={(label) => setValue("label", label)}
              buttonRef={labelButtonRef}
            />

            <SimpleDatePicker
              value={currentStartDate}
              onDateChange={(date) => setValue("startDate", date)}
              placeholder="Start Date"
              className="text-xs sm:text-sm text-gray-700 bg-gray-50 hover:bg-gray-200 rounded-lg px-2 sm:px-3 py-1 sm:py-[5px] whitespace-nowrap shrink-0"
            />

            <SimpleDatePicker
              value={currentEndDate}
              onDateChange={(date) => setValue("endDate", date)}
              placeholder="End Date"
              className="text-xs sm:text-sm text-gray-700 bg-gray-50 hover:bg-gray-200 rounded-lg px-2 sm:px-3 py-1 sm:py-[5px] whitespace-nowrap shrink-0"
            />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* <label className="p-1.5 hover:bg-gray-100 rounded cursor-pointer shrink-0">
              <AttachSVGComponent className="w-5 h-5 sm:w-6 sm:h-6" />
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                multiple
              />
            </label> */}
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
};

export default CreateSubtaskForm;
