import AttachSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/NewEmail/Attach";
import React from "react";
import { useForm } from "react-hook-form";

import { FiPlus } from "react-icons/fi";

interface TaskHeaderProps {
  onNewSubtask: () => void;
  onUpdateTask: (data: { summary: string; files: FileList | null }) => void;
}

const ActivityTaskHeader: React.FC<TaskHeaderProps> = ({
  onNewSubtask,
  onUpdateTask,
}) => {
  const { register, handleSubmit } = useForm<{
    summary: string;
    files: FileList | null;
  }>();

  const onSubmitHandler = (data: {
    summary: string;
    files: FileList | null;
  }) => {
    console.log("Task Update Data:", data);
    onUpdateTask(data);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(onSubmitHandler)();
    }
  };

  return (
    <div className="py-6 border-b border-gray-200">
      <div className="flex items-center justify-between px-6">
        <div className="pb-4">
          <p className="text-[20px] font-semibold text-gray-950">
            2nd task created
          </p>
          <p className="text-gray-500 text-sm flex items-center gap-2">
            Sub Task of{" "}
            <span className="inline-block bg-[#a3e634] rounded-full w-3 h-3"></span>
            <span className="text-gray-500 font-medium">TEA-7</span>{" "}
            <span className="text-gray-950">1st task created</span>
          </p>
        </div>
        <button
          onClick={onNewSubtask}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-base font-medium flex items-center gap-2"
        >
          <FiPlus className="w-5 h-5 text-white" /> New Sub-task
        </button>
      </div>

      <div className="flex items-center justify-between px-6 mt-4 gap-4">
        <input
          type="text"
          placeholder="Add a short Summary"
          {...register("summary")}
          onKeyDown={handleKeyDown}
          className="flex-1 text-gray-800 placeholder-gray-500 bg-transparent focus:border-blue-600 outline-none border-b border-gray-300 pb-2"
        />
        <label className="bg-gray-100 p-1 rounded-lg hover:bg-gray-200 cursor-pointer">
          <AttachSVGComponent />
          <input
            type="file"
            {...register("files")}
            className="hidden"
            multiple
          />
        </label>
      </div>
    </div>
  );
};
export default ActivityTaskHeader;
