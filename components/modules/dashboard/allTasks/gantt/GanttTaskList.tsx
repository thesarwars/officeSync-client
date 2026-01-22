"use client";
import { AiOutlineDash } from "react-icons/ai";
import { toast } from "sonner";


// import EmailSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Email";
import { BsCopy } from "react-icons/bs";
// import RemainderSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Remainder";

import { Task } from "@/types/tasks/Tasks";

interface GanttTaskListProps {
  tasks: Task[];
  selectedTaskId?: string | null;
  onTaskSelect?: (taskId: string) => void;
}

const GanttTaskList = ({
  tasks,
  selectedTaskId,
  onTaskSelect,
}: GanttTaskListProps) => {
  const handleCopyTaskUrl = (taskId: string) => {
    const url = `${window.location.origin}/task/${taskId}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success("Task URL copied to clipboard");
    });
  };

  const truncateText = (text: string, maxLength: number = 18) => {
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  const isTaskSelected = (taskId: string) => {
    return selectedTaskId === taskId;
  };

  return (
    <div className="w-full h-full border-r border-gray-200 flex flex-col bg-white overflow-hidden">
      <div className="h-[60px] border-b border-gray-200 flex items-center justify-between px-4 py-4 bg-white sticky top-0 z-10 shrink-0">
        <h3 className="text-[16px] font-semibold text-gray-900">Task Name</h3>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-auto scrollbar-thin">
        {tasks?.map((task) => {
          const isSelected = isTaskSelected(task?.id);

          return (
            <div key={task?.id} className="border-b border-gray-100">
              <div
                className="h-[44px] flex items-center gap-2 px-3 cursor-pointer transition-colors hover:opacity-80"
                style={{ backgroundColor: `${task?.status?.color}20` }}
                onClick={() => {
                  onTaskSelect?.(task?.id);
                }}
              >
                {/* Selection indicator */}
                {isSelected ? (
                  <div className="shrink-0 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                ) : (
                  <div className="shrink-0 w-5 h-5 rounded-full border-2 border-gray-300 bg-white"></div>
                )}

                <span className="text-sm font-medium flex-1 min-w-0 truncate text-gray-900">
                  {truncateText(task?.name)}
                </span>

                <div className="flex items-center gap-2">
                  <div className="shrink-0 relative group">
                    <AiOutlineDash className="w-5 h-5 text-gray-600" />
                    <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                      {task?.priority || "Normal"}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* <button className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors">
                      <EmailSVGComponent className="w-4 h-4" color="#09090B" />
                    </button>
                    <button className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors">
                      <RemainderSVGComponent className="w-4 h-4" />
                    </button> */}
                    <div className="shrink-0 relative group">
                      <button 
                        className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyTaskUrl(task?.id);
                        }}
                      >
                        <BsCopy className="w-4 h-4" />
                      </button>
                      <div className="absolute right-0 top-full mt-2 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                        Copy task link
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GanttTaskList;
