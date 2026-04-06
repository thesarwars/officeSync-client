import React from "react";
// import { RiLink } from "react-icons/ri";
import { MdClose } from "react-icons/md";
import { FieldError } from "react-hook-form";
import ReusableInput from "@/components/ui/ReusableInput";
import ReusableSelect from "@/components/ui/ReusableSelect";
import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
import SafeHtml from "@/components/shared/SafeHtml";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { priorityOptions } from "@/components/shared/Teams/constants";
import { TaskFormFieldsProps } from "./ModalTaskFormFields";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";

const DrawerTaskFormFields = ({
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
        <div className="flex flex-col gap-2">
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
                        {!isHtmlEmpty(taskSummary) ? (
                            <SafeHtml html={taskSummary} className="text-xs text-gray-500" isTruncated={true} limit={150} />
                        ) : (
                            "Write a task short summary"
                        )}
                    </button>
                    {errors?.taskName && (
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
                    options={statusOptions}
                    control={control}
                    name="status"
                    error={errors?.status}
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
                    error={errors?.team}
                    showIcons
                    placeholder="Select team"
                    className="flex-1"
                />
            </div>

            {/* Assignees */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <p className="text-sm sm:text-base sm:w-[126px]">Assignees</p>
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
                    className="flex-1"
                />
            </div>

            {/* Project */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <p className="text-sm sm:text-base sm:w-[126px]">Project</p>
                <ReusableSelect
                    options={projectOptionsMap}
                    control={control}
                    name="project"
                    error={errors?.project}
                    showIcons
                    enableSearch
                    searchPlaceholder="Search projects..."
                    placeholder="Select project"
                    className="flex-1"
                    onSearchChange={handleProjectSearch}
                    onLoadMore={handleLoadMoreProjects}
                    hasMore={hasMoreProjects}
                    isLoadingMore={isProjectsFetching}
                    disabled={isProjectDisabled}
                />
            </div>

            {/* Start Date */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <p className="text-sm sm:text-base sm:w-[126px]">Start Date</p>
                <ReusableDatePicker
                    control={control}
                    name="startDate"
                    error={errors?.startDate}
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
                    error={errors?.endDate}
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
                    error={errors?.priority}
                    placeholder="No priority"
                    className="flex-1"
                />
            </div>

            {/* Labels */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <p className="text-sm sm:text-base sm:w-[126px]">Labels</p>
                <ReusableSelect
                    options={labelOptionsMap}
                    control={control}
                    name="labelIds"
                    error={errors?.labelIds as unknown as FieldError}
                    showIcons
                    multiSelect
                    placeholder="Select labels"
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
            <div className="flex flex-col gap-2">
                <p className="text-sm sm:text-base">Attachments</p>
                <div className="flex flex-col gap-2">
                    {/* <div className="relative w-full">
                        <RiLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                            {...register("documentUrl")}
                            placeholder="Enter Document URL"
                            className="w-full h-12 pl-10 pr-3 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                        />
                    </div> */}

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

export default DrawerTaskFormFields;
