import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";
import DefaultAssignSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/DefaultAssignIcon";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";
import { SubtaskItemProps } from "@/types/subtask/Subtask";
import Image from "next/image";

const SubtaskItem: React.FC<SubtaskItemProps> = ({ task }) => {
  return (
    <div className="w-full overflow-x-auto">
      <div className="min-h-[56px] min-w-[600px] border-b border-gray-200 px-3 sm:px-5 md:px-8 py-2 sm:py-0 flex items-center justify-between hover:bg-gray-50 cursor-pointer gap-3">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span
            className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
            style={{ backgroundColor: task.status }}
          ></span>
          <span className="text-gray-950 text-sm sm:text-base font-medium whitespace-nowrap">
            {task.title}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 overflow-x-auto scrollbar-hide">
          {task.label && (
            <div className="flex items-center gap-1.5 sm:gap-2 border border-gray-200 hover:bg-blue-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm md:text-base text-gray-950 whitespace-nowrap shrink-0">
              <LabelSVGComponent color="#2563eb" className="w-4 h-4" />
              <span>{task.label}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2 border border-gray-200 hover:bg-blue-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm md:text-base text-gray-950 whitespace-nowrap shrink-0">
            <Image
              src={task.projectIcon}
              alt="project"
              width={16}
              height={16}
              className="rounded sm:w-5 sm:h-5"
            />
            <span>{task.projectName}</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 border border-gray-200 hover:bg-blue-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm md:text-base text-gray-950 whitespace-nowrap shrink-0">
            <DateSVGComponent className="w-4 h-4" />
            {task.endDate && <span>{task.endDate}</span>}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 border border-gray-200 hover:bg-blue-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm md:text-base text-gray-950 whitespace-nowrap shrink-0">
            <span>{task.createdAt}</span>
          </div>

          <div className="shrink-0">
            {task.assignee ? (
              <Image
                src={task.assignee}
                alt="assignee"
                width={32}
                height={32}
                className="rounded-full sm:w-10 sm:h-10"
              />
            ) : (
              <div className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center">
                <DefaultAssignSVGComponent className="w-full h-full" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubtaskItem;
