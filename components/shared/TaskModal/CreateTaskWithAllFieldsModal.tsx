"use client";
import { useForm } from "react-hook-form";
import { IoClose } from "react-icons/io5";
import { RiLink } from "react-icons/ri";
import { MdClose } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import ReusableInput from "@/components/ui/ReusableInput";
import ReusableSelect from "@/components/ui/ReusableSelect";
import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
import { useState, useRef } from "react";
import { TaskFormData } from "@/types/tasks/Tasks";
import RichTextEditorModal from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/ProjectDetails/components/RichTextEditorModal";
import {
    initialTaskStatuses,
    teamOptions,
    memberOptions,
    projectOptions,
    priorityOptions,
    labelOptions,
} from "@/components/shared/Teams/constants";
// import Image from "next/image";
// import project1 from "@/public/assets/dashboard-svg/ProjectsIcon/project-1.png";

interface CreateTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CreateTaskModal = ({ isOpen, onClose }: CreateTaskModalProps) => {
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
    const [taskSummary, setTaskSummary] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<TaskFormData>({
        defaultValues: {
            status: "",
            team: "",
            assignees: "",
            project: "",
            priority: "",
            label: "",
        },
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setUploadedFile(file);
        }
    };

    const handleRemoveFile = () => {
        setUploadedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleOpenEditorModal = () => {
        setIsEditorModalOpen(true);
    };

    const handleCloseEditorModal = () => {
        setIsEditorModalOpen(false);
    };

    const handleSaveSummary = (content: string) => {
        setTaskSummary(content);
    };

    const onSubmit = (data: TaskFormData) => {
        console.log("Task data:", { ...data, taskSummary });
        console.log("Uploaded file:", uploadedFile);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Glassmorphism Background */}
            <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-[720px] mx-4 rounded-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        {/* <Image src={project1} alt="Project" width={20} height={20} />
                        <span className="text-sm text-gray-600">Project name 1</span>
                        <span className="text-gray-400">›</span> */}
                        <span className="text-sm font-medium text-gray-900">New Task</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <IoClose className="w-5 h-5" />
                    </button>
                </div>

                {/* Form Content */}
                <div className="px-6 py-6">
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-5"
                    >
                        {/* Task Name */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-gray-900">
                                Task Name
                            </label>
                            <input
                                {...register("taskName", {
                                    required: "Task name is required",
                                })}
                                placeholder="Enter Task Name"
                                className="w-full h-11 px-3 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                            />
                            <button
                                type="button"
                                onClick={handleOpenEditorModal}
                                className="text-xs text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
                            >
                                {taskSummary || "Write a task short summary"}
                            </button>
                            {errors.taskName && (
                                <p className="text-sm text-red-600">{errors.taskName.message}</p>
                            )}
                        </div>

                        {/* Two Column Layout */}
                        <div className="grid grid-cols-2 gap-4">
                            {/* Status */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Status
                                </label>
                                <ReusableSelect
                                    options={initialTaskStatuses.map(status => ({
                                        ...status,
                                        value: status.id,
                                        label: status.name
                                    }))}
                                    control={control}
                                    name="status"
                                    error={errors.status}
                                    placeholder="Select status"
                                />
                            </div>

                            {/* Team */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">Team</label>
                                <ReusableSelect
                                    options={teamOptions}
                                    control={control}
                                    name="team"
                                    error={errors.team}
                                    showIcons
                                    placeholder="Select team"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Assignees */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Assignees
                                </label>
                                <ReusableSelect
                                    options={memberOptions.map(member => ({
                                        ...member,
                                        value: member.id,
                                        label: member.name
                                    }))}
                                    control={control}
                                    name="assignees"
                                    error={errors.assignees}
                                    showAvatars
                                    enableSearch
                                    multiSelect
                                    searchPlaceholder="Search members..."
                                    placeholder="Select members"
                                />
                            </div>

                            {/* Project */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Project
                                </label>
                                <ReusableSelect
                                    options={projectOptions.map(project => ({
                                        ...project,
                                        value: project.id,
                                        label: project.name
                                    }))}
                                    control={control}
                                    name="project"
                                    error={errors.project}
                                    showAvatars
                                    enableSearch
                                    searchPlaceholder="Search projects..."
                                    placeholder="Select project"
                                />
                            </div>
                        </div>

                        {/* Two Column Layout - Dates */}
                        <div className="grid grid-cols-2 gap-4">
                            {/* Start Date */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Start Date
                                </label>
                                <ReusableDatePicker
                                    control={control}
                                    name="startDate"
                                    error={errors.startDate}
                                    placeholder="Select"
                                />
                            </div>

                            {/* End Date */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    End Date
                                </label>
                                <ReusableDatePicker
                                    control={control}
                                    name="endDate"
                                    error={errors.endDate}
                                    placeholder="Select"
                                />
                            </div>
                        </div>

                        {/* Two Column Layout - Priority & Label */}
                        <div className="grid grid-cols-2 gap-4">
                            {/* Priority */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Priority
                                </label>
                                <ReusableSelect
                                    options={priorityOptions}
                                    control={control}
                                    name="priority"
                                    error={errors.priority}
                                    placeholder="No priority"
                                />
                            </div>

                            {/* Label */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Label
                                </label>
                                <ReusableSelect
                                    options={labelOptions}
                                    control={control}
                                    name="label"
                                    error={errors.label}
                                    placeholder="Select label"
                                />
                            </div>
                        </div>

                        {/* Budget */}
                        {/* Budget */}
                        <div className="flex items-center gap-4">
                            <label className="text-sm font-medium text-gray-900 w-24">
                                Budget
                            </label>
                            <ReusableInput
                                placeholder="Enter a budget"
                                register={register}
                                name="budget"
                                error={errors.budget}
                                className="flex-1"
                            />
                        </div>

                        {/* Attachments */}
                        <div className="flex gap-4">
                            <label className="text-sm font-medium text-gray-900 w-24 pt-3">
                                Attachments
                            </label>
                            <div className="flex flex-col gap-2 flex-1">
                                <div className="relative w-full">
                                    <RiLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                    <input
                                        {...register("documentUrl")}
                                        placeholder="Enter Document URL"
                                        className="w-full h-11 pl-10 pr-3 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div className="border border-dashed border-gray-300 rounded-lg p-4 hover:bg-gray-50 transition-colors w-full">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className="cursor-pointer flex flex-col items-center gap-1"
                                    >
                                        <p className="text-sm text-gray-500 font-medium">
                                            Upload a Document
                                        </p>
                                    </label>

                                    {uploadedFile && (
                                        <div className="mt-2 p-2 bg-blue-50 rounded border flex items-center justify-between">
                                            <p className="text-sm text-blue-700">
                                                Selected: {uploadedFile.name}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={handleRemoveFile}
                                                className="text-blue-700 hover:text-blue-900 transition-colors"
                                            >
                                                <MdClose className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <button
                            type="submit"
                            className="w-full h-11 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium transition-colors"
                        >
                            Create
                        </button>
                    </form>
                </div>
            </div>

            <RichTextEditorModal
                isOpen={isEditorModalOpen}
                onClose={handleCloseEditorModal}
                onSave={handleSaveSummary}
                initialContent={taskSummary}
                title="Edit Task Summary"
                placeholder="Write a task short summary"
            />
        </div>
    );
};

export default CreateTaskModal;
