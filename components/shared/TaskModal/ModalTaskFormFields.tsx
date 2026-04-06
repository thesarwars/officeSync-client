/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Control, UseFormRegister, FieldErrors, FieldError } from "react-hook-form";
// import { RiLink } from "react-icons/ri";
import { MdClose } from "react-icons/md";
import ReusableInput from "@/components/ui/ReusableInput";
import ReusableSelect from "@/components/ui/ReusableSelect";
import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
import SafeHtml from "@/components/shared/SafeHtml";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { priorityOptions } from "@/components/shared/Teams/constants";
import { TaskFormData } from "@/types/tasks/Tasks";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";

export interface SelectOption {
    value: string | number;
    label: string;
    color?: string;
    icon?: any;
    avatar?: any;
}

export interface TaskFormFieldsProps {
    register: UseFormRegister<TaskFormData>;
    control: Control<TaskFormData>;
    errors: FieldErrors<TaskFormData>;
    statusOptions: SelectOption[];
    teamOptions: SelectOption[];
    memberOptions: SelectOption[];
    projectOptionsMap: SelectOption[];
    labelOptionsMap: SelectOption[];
    hasMoreProjects: boolean;
    isProjectsFetching: boolean;
    handleProjectSearch: (query: string) => void;
    handleLoadMoreProjects: () => void;
    taskSummary: string;
    uploadedFile: File | null;
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    handleOpenEditorModal: () => void;
    handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleRemoveFile: () => void;
    isProjectDisabled?: boolean;
}

const ModalTaskFormFields = ({
    register,
    control,
    errors,
    statusOptions,
    teamOptions,
    memberOptions,
    projectOptionsMap,
    labelOptionsMap,
    hasMoreProjects,
    isProjectsFetching,
    handleProjectSearch,
    handleLoadMoreProjects,
    taskSummary,
    uploadedFile,
    fileInputRef,
    handleOpenEditorModal,
    handleFileChange,
    handleRemoveFile,
    isProjectDisabled,
}: TaskFormFieldsProps) => {
    return (
        <div className="flex flex-col gap-5">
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
                    {!isHtmlEmpty(taskSummary) ? (
                        <SafeHtml html={taskSummary} className="text-xs text-gray-500" isTruncated={true} limit={150} />
                    ) : (
                        "Write a task short summary"
                    )}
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
                        options={statusOptions}
                        control={control}
                        name="status"
                        error={errors?.status}
                        showIcons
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
                        error={errors?.team}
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
                        options={memberOptions}
                        control={control}
                        name="assignees"
                        error={errors?.assignees}
                        leftIcon={UserIconSVGComponent}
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
                        options={projectOptionsMap}
                        control={control}
                        name="project"
                        error={errors?.project}
                        showIcons
                        enableSearch
                        searchPlaceholder="Search projects..."
                        placeholder="Select project"
                        onSearchChange={handleProjectSearch}
                        onLoadMore={handleLoadMoreProjects}
                        hasMore={hasMoreProjects}
                        isLoadingMore={isProjectsFetching}
                        disabled={isProjectDisabled}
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
                        error={errors?.startDate}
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
                        error={errors?.endDate}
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
                        error={errors?.priority}
                        placeholder="No priority"
                    />
                </div>

                {/* Label */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-900">
                        Labels
                    </label>
                    <ReusableSelect
                        options={labelOptionsMap}
                        control={control}
                        name="labelIds"
                        error={errors?.labelIds as unknown as FieldError}
                        showIcons
                        multiSelect
                        placeholder="Select labels"
                    />
                </div>
            </div>

            {/* Budget */}
            <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-gray-900 w-24">
                    Budget
                </label>
                <ReusableInput
                    placeholder="Enter a budget"
                    register={register}
                    name="budget"
                    validation={{
                        pattern: {
                            value: /^[0-9]+(\.[0-9]{1,2})?$/,
                            message: "Budget must be number",
                        },
                    }}
                    error={errors?.budget}
                    className="flex-1"
                />
            </div>

            {/* Attachments */}
            <div className="flex gap-4">
                <label className="text-sm font-medium text-gray-900 w-24 pt-3">
                    Attachments
                </label>
                <div className="flex flex-col gap-2 flex-1">
                    {/* <div className="relative w-full">
                        <RiLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                            {...register("documentUrl")}
                            placeholder="Enter Document URL"
                            className="w-full h-11 pl-10 pr-3 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                        />
                    </div> */}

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
                                    Selected: {uploadedFile?.name}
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
        </div>
    );
};

export default ModalTaskFormFields;
