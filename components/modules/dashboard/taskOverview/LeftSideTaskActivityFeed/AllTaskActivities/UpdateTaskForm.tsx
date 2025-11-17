import React from "react";
import { useForm } from "react-hook-form";
import AttachSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Attach";
interface UpdateTaskFormData {
  summary: string;
  file?: FileList;
}

interface UpdateTaskFormProps {
  onSubmit: (data: UpdateTaskFormData) => void;
}

const UpdateTaskForm: React.FC<UpdateTaskFormProps> = ({ onSubmit }) => {
  const { register, handleSubmit } = useForm<UpdateTaskFormData>();

  const handleFormSubmit = (data: UpdateTaskFormData) => {
    onSubmit(data);
  };

  return (
    <div className="p-6 border-b border-gray-200">
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <input
          {...register("summary")}
          type="text"
          placeholder="Update current task summary..."
          className="w-full text-gray-800 placeholder-gray-500 bg-transparent focus:border-blue-600 outline-none border-b border-gray-200 pb-2 mb-4"
        />
        <div className="flex items-center gap-2">
          <input
            {...register("file")}
            type="file"
            id="update-file"
            className="hidden"
          />
          <label
            htmlFor="update-file"
            className="bg-gray-100 p-2 hover:bg-gray-200 rounded transition-colors cursor-pointer"
          >
            <AttachSVGComponent />
          </label>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
          >
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateTaskForm;
