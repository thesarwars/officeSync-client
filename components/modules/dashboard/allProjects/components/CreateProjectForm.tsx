/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { useFormContext, Controller, FieldError } from "react-hook-form";
import Image from "next/image";
import { IoCloseCircle } from "react-icons/io5";
import msIcon from "@/public/assets/dashboard-svg/ProjectsIcon/ms-icon.png";
import SafeHtml from "@/components/shared/SafeHtml";
import { isHtmlEmpty } from "@/lib/utils/htmlUtils";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import ReusableSelect from "@/components/ui/ReusableSelect";
import ReusableInput from "@/components/ui/ReusableInput";
import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
import { FormData } from "@/types/projects/Projects";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import teamIcon from "@/public/assets/dashboard-svg/ProjectsIcon/team-icon.png";
import { priorityOptions } from "@/components/shared/Teams/constants";

interface CreateProjectFormProps {
  options: {
    statusOptions: any[];
    teamOptions: any[];
    leadOptions: any[];
    memberOptions: any[];
    labelOptions: any[];
  };
  selectedIconName: string | null;
  projectSummary: string;
  onIconClick: () => void;
  onRemoveIcon: (e: React.MouseEvent) => void;
  onOpenEditor: () => void;
}

const CreateProjectForm = ({
  options,
  selectedIconName,
  projectSummary,
  onIconClick,
  onRemoveIcon,
  onOpenEditor,
}: CreateProjectFormProps) => {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FormData>();

  const {
    statusOptions,
    teamOptions,
    leadOptions,
    memberOptions,
    labelOptions,
  } = options;

  const projectIconComponent = selectedIconName ? getLibraryIcon(selectedIconName) : null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 mb-6">
        <p className="text-sm sm:text-base text-gray-950 sm:w-[126px]">Project Name</p>
        <div className="flex flex-col gap-2 flex-1">
          <div className="flex items-center gap-1">
            <div
              onClick={onIconClick}
              className="relative border border-gray-200 p-2 bg-gray-50 rounded-lg w-12 h-12 flex items-center justify-center shrink-0 cursor-pointer hover:bg-gray-100 transition-colors"
            >
              {projectIconComponent ? (
                React.createElement(projectIconComponent, { className: "w-6 h-6 text-blue-600" })
              ) : (
                <Image src={msIcon} alt="MS Icon" width={20} height={20} />
              )}
              {selectedIconName && (
                <button
                  type="button"
                  onClick={onRemoveIcon}
                  className="absolute -top-1 -right-1 text-red-500 hover:text-red-600 bg-white rounded-full p-0.5 shadow-sm"
                >
                  <IoCloseCircle className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex-1">
              <Controller
                name="projectName"
                control={control}
                rules={{ required: "Project name is required" }}
                render={({ field }) => (
                  <input
                    {...field}
                    type="text"
                    placeholder="Enter Project Name"
                    className="w-full h-12 p-3.5 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                  />
                )}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenEditor}
            className="text-xs text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
          >
            {!isHtmlEmpty(projectSummary) ? (
              <SafeHtml html={projectSummary} className="text-xs text-gray-500" isTruncated={true} limit={150} />
            ) : (
              "Write a short summary"
            )}
          </button>
          {errors.projectName && (
            <p className="text-sm text-red-600 mt-1">
              {errors.projectName.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <p className="text-sm sm:text-base sm:w-[126px]">Status</p>
        <ReusableSelect
          options={statusOptions}
          control={control}
          name="status"
          error={errors?.status}
          placeholder="Select status"
          showIcons
          className="flex-1"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <p className="text-sm sm:text-base sm:w-[126px]">Team</p>
        <ReusableSelect
          options={teamOptions}
          control={control}
          name="team"
          error={errors?.team}
          leftIcon={teamIcon}
          showIcons={!!teamOptions.find((t: any) => t?.icon)}
          placeholder="Select team"
          className="flex-1"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <p className="text-sm sm:text-base sm:w-[126px]">Lead</p>
        <ReusableSelect
          options={leadOptions}
          control={control}
          name="leads"
          error={errors?.leads}
          leftIcon={UserIconSVGComponent}
          showAvatars
          enableSearch
          searchPlaceholder="Search lead..."
          placeholder="Lead"
          className="flex-1"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <p className="text-sm sm:text-base sm:w-[126px]">Members</p>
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

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <p className="text-sm sm:text-base sm:w-[126px]">Labels</p>
        <ReusableSelect
          options={labelOptions}
          control={control}
          name="labelIds"
          error={errors?.labelIds as unknown as FieldError}
          showIcons
          multiSelect
          placeholder="Select labels"
          className="flex-1"
        />
      </div>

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

      <div className="flex flex-col gap-1">
        <p className="text-sm sm:text-base">Add Description</p>
        <textarea
          {...register("description")}
          placeholder="Write description"
          className="w-full h-20 sm:h-12 rounded-lg border border-gray-200 p-3.5 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500 resize-none"
        />
        {errors?.description && (
          <p className="text-sm text-red-600 mt-1">
            {errors?.description?.message}
          </p>
        )}
      </div>
    </div>
  );
};

export default CreateProjectForm;
