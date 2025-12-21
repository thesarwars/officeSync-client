"use client";
import { useForm } from "react-hook-form";
import teamIcon from "@/public/assets/dashboard-svg/ProjectsIcon/team-icon.png";
import { IoClose } from "react-icons/io5";
import { RiLink } from "react-icons/ri";
import { MdClose } from "react-icons/md";
import ReusableInput from "@/components/ui/ReusableInput";
import ReusableSelect from "@/components/ui/ReusableSelect";
import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
import { useState, useRef } from "react";
import { TaskFormData } from "@/types/tasks/Tasks";
import RichTextEditorModal from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/ProjectDetails/components/RichTextEditorModal";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import {
    initialTaskStatuses,
    teamOptions,
    memberOptions,
    projectOptions,
    priorityOptions,
    labelOptions,
} from "@/components/shared/Teams/constants";
interface CreateTaskDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

const CreateTaskDrawer = ({ isOpen, onClose }: CreateTaskDrawerProps) => {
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

    return (
        <>
            {/* Backdrop Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/15 z-40 transition-opacity duration-300"
                    onClick={onClose}
                />
            )}

            {/* Drawer */}
            <div
                className={`fixed right-0 top-0  h-full w-full sm:w-full md:w-[65%] lg:w-[534px] bg-white z-50 shadow-xl overflow-y-auto transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"
                    }`}
            >
                {/* Drawer header */}
                <div className="flex items-center justify-between py-4.5 lg:py-6.5 px-4">
                    <p className="text-sm sm:text-base text-gray-950 font-medium">
                        Create New Task
                    </p>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <IoClose className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                </div>


                <hr className="border border-gray-200" />

                <div className="px-4 py-4 sm:py-6 ">
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-2"
                    >
                        {/* Task Name */}
                        <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 mb-6">
                            <p className="text-sm sm:text-base text-gray-950 sm:w-[126px]">
                                Task Name
                            </p>
                            <div className="flex flex-col gap-2 flex-1">
                                <input
                                    {...register("taskName", {
                                        required: "Task name is required",
                                    })}
                                    placeholder="Enter Task Name"
                                    className="w-full h-12 p-3.5 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                                />
                                <button
                                    type="button"
                                    onClick={handleOpenEditorModal}
                                    className="text-xs text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
                                >
                                    {taskSummary || "Write a task short summary"}
                                </button>
                                {errors.taskName && (
                                    <p className="text-sm text-red-600">
                                        {errors.taskName.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Status */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm sm:text-base sm:w-[126px]">Status</p>
                            <ReusableSelect
                                options={initialTaskStatuses.map(status => ({
                                    ...status,
                                    value: status.id,
                                    label: status.name
                                }))}
                                control={control}
                                name="status"
                                error={errors.status}
                                showIcons
                                placeholder="Select status"
                                className="flex-1"
                            />
                        </div>

                        {/* Team */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm sm:text-base sm:w-[126px]">Team</p>
                            <ReusableSelect
                                options={teamOptions}
                                control={control}
                                name="team"
                                error={errors.team}
                                leftIcon={teamIcon}
                                showIcons
                                placeholder="Select team"
                                className="flex-1"
                            />
                        </div>

                        {/* Assignees */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm sm:text-base sm:w-[126px]">Assignees</p>
                            <ReusableSelect
                                options={memberOptions.map(member => ({
                                    ...member,
                                    value: member.id,
                                    label: member.name
                                }))}
                                control={control}
                                name="assignees"
                                error={errors.assignees}
                                leftIcon={UserIconSVGComponent}
                                showAvatars
                                enableSearch
                                multiSelect
                                searchPlaceholder="Search members..."
                                placeholder="Select members"
                                className="flex-1"
                            />
                        </div>

                        {/* Project */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm sm:text-base sm:w-[126px]">Project</p>
                            <ReusableSelect
                                options={projectOptions.map(project => ({
                                    ...project,
                                    value: project.id,
                                    label: project.name
                                }))}
                                control={control}
                                name="project"
                                error={errors.project}
                                leftIcon={UserIconSVGComponent}
                                showAvatars
                                enableSearch
                                searchPlaceholder="Search projects..."
                                placeholder="Select project"
                                className="flex-1"
                            />
                        </div>

                        {/* Start Date */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm sm:text-base sm:w-[126px]">Start Date</p>
                            <ReusableDatePicker
                                control={control}
                                name="startDate"
                                error={errors.startDate}
                                placeholder="Select"
                                className="flex-1"
                            />
                        </div>

                        {/* End Date */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm sm:text-base sm:w-[126px]">End Date</p>
                            <ReusableDatePicker
                                control={control}
                                name="endDate"
                                error={errors.endDate}
                                placeholder="Select"
                                className="flex-1"
                            />
                        </div>

                        {/* Priority */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm sm:text-base sm:w-[126px]">Priority</p>
                            <ReusableSelect
                                options={priorityOptions}
                                control={control}
                                name="priority"
                                error={errors.priority}
                                placeholder="No priority"
                                className="flex-1"
                            />
                        </div>

                        {/* Label */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm sm:text-base sm:w-[126px]">Label</p>
                            <ReusableSelect
                                options={labelOptions}
                                control={control}
                                name="label"
                                error={errors.label}
                                showIcons
                                placeholder="Select label"
                                className="flex-1"
                            />
                        </div>

                        {/* Budget */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm sm:text-base sm:w-[126px]">Budget</p>
                            <ReusableInput
                                placeholder="Enter a budget"
                                register={register}
                                name="budget"
                                error={errors.budget}
                                className="flex-1"
                            />
                        </div>

                        {/* Attachments */}
                        <div className="flex flex-col gap-2">
                            <p className="text-sm sm:text-base">Attachments</p>
                            <div className="flex flex-col gap-2">
                                <div className="relative w-full">
                                    <RiLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                    <input
                                        {...register("documentUrl")}
                                        placeholder="Enter Document URL"
                                        className="w-full h-12 pl-10 pr-3 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div className="border border-dashed border-gray-300 rounded-lg p-4 hover:bg-gray-50 transition-colors w-full">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        id="file-upload-drawer"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                    <label
                                        htmlFor="file-upload-drawer"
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
                        <div className="flex flex-col sm:flex-row items-center gap-3 sm:justify-between mt-6 sm:mt-8">
                            <button
                                type="button"
                                onClick={onClose}
                                className="w-full sm:w-[140px] h-10 py-3.5 px-2.5 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium transition-colors flex items-center justify-center order-2 sm:order-1"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="w-full sm:w-[140px] h-10 py-3.5 px-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm flex items-center justify-center transition-colors order-1 sm:order-2"
                            >
                                Create
                            </button>
                        </div>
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
        </>
    );
};

export default CreateTaskDrawer;
