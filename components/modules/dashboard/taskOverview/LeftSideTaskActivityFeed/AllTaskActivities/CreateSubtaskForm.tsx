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
    <div
      className="w-full border border-gray-200 mx-4 my-5 rounded-lg"
      style={{ width: "calc(100% - 32px)" }}
    >
      {/* Toolbar Header */}
      <div className="flex items-center gap-4 mb-4 p-4">
        {/* Status Dropdown */}
        <ReusableSubtaskCreationDropdown
          trigger={
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 text-gray-950 text-sm">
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

        <div className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg">
          <TeamsSVGComponent />
          <span>Team 1</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg">
          <Image
            src={project2}
            alt="project"
            width={16}
            height={16}
            className="rounded"
          />
          <span>Project 2</span>
        </div>
      </div>

      {/* Body Content */}
      <div className="px-4 space-y-3 pb-4">
        <input
          type="text"
          placeholder="Enter task title"
          {...register("title", { required: true })}
          className="w-full text-gray-800 placeholder-gray-500 bg-transparent focus:border-blue-600 outline-none border-b border-gray-300 pb-2"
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
        <div className="px-4 mt-3 flex flex-wrap gap-2">
          {attachedFiles.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded text-sm"
            >
              <span className="text-gray-700 truncate max-w-[150px]">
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
      <div className="px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Priority Dropdown */}
          <ReusableSubtaskCreationDropdown
            trigger={
              <button className="p-2 hover:bg-gray-100 rounded-lg bg-gray-50 flex items-center justify-center">
                <AiOutlineDash className="w-5 h-5" />
              </button>
            }
            options={priorityOptions}
            onSelect={(value) => setValue("priority", value)}
            dropdownClassName="w-32"
          />

          {/* Assign Dropdown */}
          <ReusableSubtaskCreationDropdown
            trigger={
              <button className="p-1.5 hover:bg-gray-200 bg-gray-50 rounded-lg">
                <DefaultAssignSVGComponent color="#18181a" />
              </button>
            }
            options={assignOptions}
            onSelect={(value) => setValue("assignee", value)}
            dropdownClassName="w-40"
          />

          {/* Label Dropdown */}
          <ReusableSubtaskCreationDropdown
            trigger={
              <button className="p-1.5 hover:bg-gray-200 bg-gray-50 rounded-lg">
                <LabelSelectSVGComponent className="w-6 h-6" />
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
            className="text-sm text-gray-700 bg-gray-50 hover:bg-gray-200 rounded-lg px-3 py-[5px]"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="p-1.5 hover:bg-gray-100 rounded cursor-pointer">
            <AttachSVGComponent />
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
            className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreateClick}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateSubtaskForm;
