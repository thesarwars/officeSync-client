/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Image from "next/image";
import project2 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/project-1.png";
import member from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member1.png";
import DefaultAssignSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/DefaultAssignIcon";
import AttachSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Attach";
import LabelSelectSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/LabelSelect";
import TeamsSVGComponent from "@/public/assets/dashboard-svg/Teams";
import SimpleDatePicker from "@/components/shared/DetailsOverview/SimpleDatePicker";
import { AiOutlineDash } from "react-icons/ai";
import {
  CreateSubtaskFormProps,
  DropdownOption,
} from "@/types/subtask/Subtask";
import ReusableSubtaskCreationDropdown from "./ReusableSubTaskCreationDropdown";
import { EditorContent } from "@tiptap/react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import ReuseableTipTapEditorToolbar from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/NewEmailModal/ReuseableTipTapEditorToolbar";

const CreateSubtaskForm: React.FC<CreateSubtaskFormProps> = ({
  onSubmit,
  onClose,
}) => {
  const { register, handleSubmit, setValue, control } = useForm({
    defaultValues: {
      title: "",
      summary: "",
      status: { name: "To-do", color: "#a3e634" },
      priority: "---",
      assignee: null,
      label: "",
      endDate: null as string | null,
      files: [] as File[],
    },
  });

  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const currentStatus = useWatch({ control, name: "status" });
  const currentEndDate = useWatch({ control, name: "endDate" });

  const editor = useTipTapEditor({
    initialContent: "",
    onUpdate: (content) => {
      setValue("summary", content);
    },
    minHeight: "100px",
    maxHeight: "150px",
    placeholder: "Add a short summary",
  });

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

  const onSubmitHandler = (data: any) => {
    console.log("Create Subtask Data:", {
      ...data,
      files: attachedFiles,
    });
    onSubmit({ ...data, files: attachedFiles });
    onClose();
  };

  const handleCreateClick = () => {
    handleSubmit(onSubmitHandler)();
  };

  // Dropdown Options
  const statusOptions: DropdownOption[] = [
    {
      label: "To-do",
      value: { name: "To-do", color: "#a3e634" },
      color: "#a3e634",
    },
    {
      label: "In Progress",
      value: { name: "In Progress", color: "#3b82f6" },
      color: "#3b82f6",
    },
    {
      label: "Done",
      value: { name: "Done", color: "#10b981" },
      color: "#10b981",
    },
    {
      label: "Blocked",
      value: { name: "Blocked", color: "#ef4444" },
      color: "#ef4444",
    },
  ];

  const priorityOptions: DropdownOption[] = [
    { label: "Low", value: "Low" },
    { label: "Medium", value: "Medium" },
    { label: "High", value: "High" },
    { label: "Urgent", value: "Urgent" },
  ];

  const labelOptions: DropdownOption[] = [
    { label: "Bug", value: "Bug" },
    { label: "Feature", value: "Feature" },
    { label: "Enhancement", value: "Enhancement" },
    { label: "Documentation", value: "Documentation" },
  ];

  const assignOptions: DropdownOption[] = [
    {
      label: "Member 1",
      value: { name: "Member 1", image: member },
      icon: (
        <Image
          src={member}
          alt="member"
          width={20}
          height={20}
          className="rounded-full"
        />
      ),
    },
  ];

  const handleStatusChange = (value: any) => {
    setValue("status", value);
  };

  return (
    <div className="w-full overflow-x-auto">
      <div
        className="border border-gray-200 mx-3 sm:mx-4 my-4 sm:my-5 rounded-lg min-w-[600px]"
      >
        {/* Toolbar Header */}
        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 p-3 sm:p-4 overflow-x-auto scrollbar-hide">
          {/* Status Dropdown */}
          <ReusableSubtaskCreationDropdown
            trigger={
              <button className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-gray-50 text-gray-950 text-xs sm:text-sm whitespace-nowrap shrink-0">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: currentStatus.color }}
                ></span>
                {currentStatus.name}
              </button>
            }
            options={statusOptions}
            onSelect={handleStatusChange}
            dropdownClassName="w-40"
          />

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-700 bg-gray-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg whitespace-nowrap shrink-0">
            <TeamsSVGComponent className="w-4 h-4" />
            <span>Team 1</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-700 bg-gray-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg whitespace-nowrap shrink-0">
            <Image
              src={project2}
              alt="project"
              width={14}
              height={14}
              className="rounded sm:w-4 sm:h-4"
            />
            <span>Project 2</span>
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
        {attachedFiles.length > 0 && (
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
        )}

        {/* Bottom Bar */}
        <div className="px-3 sm:px-4 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide">
            {/* Priority Dropdown */}
            <ReusableSubtaskCreationDropdown
              trigger={
                <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                  <AiOutlineDash className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              }
              options={priorityOptions}
              onSelect={(value) => setValue("priority", value)}
              dropdownClassName="w-32"
            />

            {/* Assign Dropdown */}
            <ReusableSubtaskCreationDropdown
              trigger={
                <button className="p-1.5 hover:bg-gray-200 bg-gray-50 rounded-lg shrink-0">
                  <DefaultAssignSVGComponent color="#18181a" className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              }
              options={assignOptions}
              onSelect={(value) => setValue("assignee", value)}
              dropdownClassName="w-40"
            />

            {/* Label Dropdown */}
            <ReusableSubtaskCreationDropdown
              trigger={
                <button className="p-1.5 hover:bg-gray-200 bg-gray-50 rounded-lg shrink-0">
                  <LabelSelectSVGComponent className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              }
              options={labelOptions}
              onSelect={(value) => setValue("label", value)}
              dropdownClassName="w-40"
            />

            <SimpleDatePicker
              value={currentEndDate}
              onDateChange={(date) => setValue("endDate", date)}
              placeholder="End Date"
              className="text-xs sm:text-sm text-gray-700 bg-gray-50 hover:bg-gray-200 rounded-lg px-2 sm:px-3 py-1 sm:py-[5px] whitespace-nowrap shrink-0"
            />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <label className="p-1.5 hover:bg-gray-100 rounded cursor-pointer shrink-0">
              <AttachSVGComponent className="w-5 h-5 sm:w-6 sm:h-6" />
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                multiple
              />
            </label>
            <button
              type="button"
              onClick={onClose}
              className="px-3 sm:px-4 py-1.5 sm:py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateClick}
              className="px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              Create
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateSubtaskForm;
