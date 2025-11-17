import { useForm } from "react-hook-form";

import teamIcon from "@/public/assets/dashboard-svg/ProjectsIcon/team-icon.png";
import { FaUser } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { RiLink } from "react-icons/ri";
import { MdClose } from "react-icons/md";
import ReusableInput from "@/components/ui/ReusableInput";
import ReusableSelect from "@/components/ui/ReusableSelect";
import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
import { useState, useRef } from "react";
import { TaskFormData } from "@/types/tasks/Tasks";

interface CreateTaskDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateTaskDrawer = ({ isOpen, onClose }: CreateTaskDrawerProps) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormData>({
    defaultValues: {
      status: "brainstorm",
    },
  });

  const statusOptions = [
    { value: "brainstorm", label: "Brainstorm", color: "bg-purple-500" },
    { value: "todo", label: "To-do", color: "bg-lime-500" },
    { value: "inprogress", label: "In Progress", color: "bg-yellow-500" },
    { value: "incheck", label: "In-check", color: "bg-fuchsia-500" },
    { value: "done", label: "Done", color: "bg-green-500" },
    { value: "onhold", label: "On-hold", color: "bg-red-500" },
  ];

  const teamOptions = [
    { value: "team1", label: "Team Name 1" },
    { value: "team2", label: "Team Name 2" },
  ];

  const projectOptions = [
    { value: "project1", label: "Project 1" },
    { value: "project2", label: "Project 2" },
  ];

  const priorityOptions = [
    { value: "none", label: "No Priority" },
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ];

  const labelOptions = [
    { value: "label1", label: "Select label" },
    { value: "label2", label: "Label 2" },
  ];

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

  const onSubmit = (data: TaskFormData) => {
    console.log("Task data:", data);
    console.log("Uploaded file:", uploadedFile);
    onClose();
  };

  return (
    <>
      <div
        className={`fixed right-0 top-0 h-full w-[534px] bg-white z-50 shadow-xl overflow-y-auto transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between py-6.5 px-4">
          <p className="text-base text-gray-950 font-medium">Create New Task</p>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <IoClose className="w-6 h-6" />
          </button>
        </div>

        <hr className="border border-gray-200" />

        <div className="px-4 py-6">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-2"
          >
            <div className="flex items-start gap-4 mb-6">
              <p className="text-base text-gray-950 w-[126px]">Task Name</p>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1">
                  <div className="w-[360px]">
                    <input
                      {...register("taskName", {
                        required: "Task name is required",
                      })}
                      placeholder="Enter Task Name"
                      className="w-[360px] h-12 p-3.5 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  Write a task short summary
                </p>
                {errors.taskName && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.taskName.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p>Status</p>
              <ReusableSelect
                options={statusOptions}
                control={control}
                name="status"
                error={errors.status}
                placeholder="Select status"
              />
            </div>

            <div className="flex items-center justify-between">
              <p>Team</p>
              <ReusableSelect
                options={teamOptions}
                control={control}
                name="team"
                error={errors.team}
                leftIcon={teamIcon}
              />
            </div>

            <div className="flex items-center justify-between">
              <p>Assignees</p>
              <ReusableSelect
                options={[]}
                control={control}
                name="assignees"
                error={errors.assignees}
                leftIcon={FaUser}
                placeholder="Select members"
              />
            </div>

            <div className="flex items-center justify-between">
              <p>Project</p>
              <ReusableSelect
                options={projectOptions}
                control={control}
                name="project"
                error={errors.project}
                placeholder="Select project"
              />
            </div>

            <div className="flex items-center justify-between">
              <p>Start Date</p>
              <ReusableDatePicker
                register={register}
                name="startDate"
                error={errors.startDate}
                placeholder="Select"
              />
            </div>

            <div className="flex items-center justify-between">
              <p>End Date</p>
              <ReusableDatePicker
                register={register}
                name="endDate"
                error={errors.endDate}
                placeholder="Select"
              />
            </div>

            <div className="flex items-center justify-between">
              <p>Priority</p>
              <ReusableSelect
                options={priorityOptions}
                control={control}
                name="priority"
                error={errors.priority}
                placeholder="Select"
              />
            </div>

            <div className="flex items-center justify-between">
              <p>Label</p>
              <ReusableSelect
                options={labelOptions}
                control={control}
                name="label"
                error={errors.label}
                placeholder="Select"
              />
            </div>

            <div className="flex items-center justify-between">
              <p>Budget</p>
              <ReusableInput
                placeholder="Enter a budget"
                register={register}
                name="budget"
                error={errors.budget}
              />
            </div>

            <div className="flex items-start justify-between">
              <p>Attachment</p>
              <div className="flex flex-col gap-2 w-[360px]">
                <div className="relative">
                  <RiLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    {...register("documentUrl")}
                    placeholder="Enter document Url"
                    className="w-full h-12 pl-10 pr-3 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="border border-dashed border-gray-300 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="file-upload"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <p className="text-sm text-gray-500">Upload a Document</p>
                    <p className="text-xs text-gray-400">
                      Click to browse files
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

            <div className="flex items-center justify-between mt-8">
              <button
                type="button"
                onClick={onClose}
                className="w-[140px] h-10 py-3.5 px-2.5 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium transition-colors flex items-center justify-center"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-[140px] h-10 py-3.5 px-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm flex items-center justify-center transition-colors"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreateTaskDrawer;
