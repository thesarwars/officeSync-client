import { useForm } from "react-hook-form";
import Image from "next/image";
import msIcon from "@/public/assets/dashboard-svg/ProjectsIcon/ms-icon.png";
import teamIcon from "@/public/assets/dashboard-svg/ProjectsIcon/team-icon.png";
import { IoClose } from "react-icons/io5";
import ReusableInput from "@/components/ui/ReusableInput";
import ReusableSelect from "@/components/ui/ReusableSelect";
import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
import { FormData } from "@/types/projects/Projects";
import RichTextEditorModal from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/ProjectDetails/components/RichTextEditorModal";
import { useState } from "react";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import {
  initialProjectStatuses,
  teamOptions,
  leadOptions,
  memberOptions,
  priorityOptions,
  labelOptions,
} from "@/components/shared/Teams/constants";

interface CreateProjectDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  conversationId?: string;
  initialProjectName?: string;
}

const CreateProjectDrawer = ({ isOpen, onClose, initialProjectName }: CreateProjectDrawerProps) => {
  const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
  const [projectSummary, setProjectSummary] = useState("");

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      projectName: initialProjectName || "",
      team: "",
      priority: "",
      label: "",
      leads: "",
      assignees: "",
      status: "",
    },
  });

  const handleOpenEditorModal = () => {
    setIsEditorModalOpen(true);
  };

  const handleCloseEditorModal = () => {
    setIsEditorModalOpen(false);
  };

  const handleSaveSummary = (content: string) => {
    setProjectSummary(content);
  };

  const onSubmit = (data: FormData) => {
    console.log("Form data:", { ...data, projectSummary });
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
        className={`fixed right-0 top-0 h-full w-full sm:w-full md:w-[65%] lg:w-[534px] bg-white z-50 shadow-xl overflow-y-auto transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between py-4.5 lg:py-6.5 px-4">
          <p className="text-sm sm:text-base text-gray-950 font-medium">
            Create New Projects
          </p>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <IoClose className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <hr className="border border-gray-200" />

        <div className="px-4 py-4 sm:py-6">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-2"
          >
            <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 mb-6">
              <p className="text-sm sm:text-base text-gray-950 sm:w-[126px]">Project Name</p>
              <div className="flex flex-col gap-2 flex-1">
                <div className="flex items-center gap-1">
                  <div className="border border-gray-200 p-2 bg-gray-50 rounded-lg w-12 h-12 flex items-center justify-center shrink-0">
                    <Image src={msIcon} alt="MS Icon" width={20} height={20} />
                  </div>
                  <div className="flex-1">
                    <input
                      {...register("projectName", {
                        required: "Project name is required",
                      })}
                      placeholder="Enter Project Name"
                      className="w-full h-12 p-3.5 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleOpenEditorModal}
                  className="text-xs text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
                >
                  {projectSummary || "Write a short summary"}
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
                options={initialProjectStatuses.map(status => ({
                  ...status,
                  value: status.id,
                  label: status.name
                }))}
                control={control}
                name="status"
                error={errors.status}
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
                error={errors.team}
                leftIcon={teamIcon}
                showIcons
                placeholder="Select team"
                className="flex-1"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <p className="text-sm sm:text-base sm:w-[126px]">Leads</p>
              <ReusableSelect
                options={leadOptions.map(lead => ({
                  ...lead,
                  value: lead.id,
                  label: lead.name
                }))}
                control={control}
                name="leads"
                error={errors.leads}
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

            <div className="flex flex-col gap-1">
              <p className="text-sm sm:text-base">Add Description</p>
              <textarea
                {...register("description")}
                placeholder="Write description"
                className="w-full h-20 sm:h-12 rounded-lg border border-gray-200 p-3.5 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500 resize-none"
              />
              {errors.description && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.description.message}
                </p>
              )}
            </div>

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
        initialContent={projectSummary}
        title="Edit Summary"
        placeholder="Write a short summary"
      />
    </>
  );
};

export default CreateProjectDrawer;
