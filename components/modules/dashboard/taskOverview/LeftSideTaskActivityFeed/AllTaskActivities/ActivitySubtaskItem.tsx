import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";
import DefaultAssignSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/DefaultAssignIcon";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";
import { SubtaskItemProps } from "@/types/subtask/Subtask";
import Image from "next/image";

const SubtaskItem: React.FC<SubtaskItemProps> = ({ task }) => {
  return (
    <div className="h-14 w-full border-b border-gray-200 px-8 flex items-center justify-between hover:bg-gray-50 cursor-pointer">
      <div className="flex items-center gap-3">
        <span
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: task.status }}
        ></span>
        <span className="text-gray-950 text-base font-medium">
          {task.title}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {task.label && (
          <div className="flex items-center gap-2 border border-gray-200 hover:bg-blue-50 px-3 py-1 rounded-full text-base text-gray-950">
            <LabelSVGComponent color="#2563eb" />
            <span>{task.label}</span>
          </div>
        )}

        <div className="flex items-center gap-2 border border-gray-200 hover:bg-blue-50 px-3 py-1 rounded-full text-base text-gray-950">
          <Image
            src={task.projectIcon}
            alt="project"
            width={20}
            height={20}
            className="rounded"
          />
          <span>{task.projectName}</span>
        </div>

        <div className="flex items-center gap-2 border border-gray-200 hover:bg-blue-50 px-3 py-1 rounded-full text-base text-gray-950">
          <DateSVGComponent />
          {task.endDate && <span>{task.endDate}</span>}
        </div>

        <div className="flex items-center gap-2 border border-gray-200 hover:bg-blue-50 px-3 py-1 rounded-full text-base text-gray-950">
          <span>{task.createdAt}</span>
        </div>

        <div>
          {task.assignee ? (
            <Image
              src={task.assignee}
              alt="assignee"
              width={40}
              height={40}
              className="rounded-full"
            />
          ) : (
            <div className="w-6 h-6 flex items-center justify-center">
              <DefaultAssignSVGComponent />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubtaskItem;
