"use client";
import { useState } from "react";
import { AiOutlineDash } from "react-icons/ai";


import EmailSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Email";
import ArrowReturnLeftSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ArrowReturnLeft";
import RemainderSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/Remainder";

import { Task } from "@/types/tasks/Tasks";

interface SelectedTask {
  taskId: string;
}

interface GanttTaskListProps {
  tasks: Task[];
  onExpandChange?: (expandedIds: string[]) => void;
  expandedTasks?: string[];
  selectedTask?: SelectedTask | null;
  onTaskSelect?: (taskId: string) => void;
}

const GanttTaskList = ({
  tasks,
  onExpandChange,
  expandedTasks: controlledExpandedTasks,
  selectedTask,
  onTaskSelect,
}: GanttTaskListProps) => {
  const [internalExpandedTasks, setInternalExpandedTasks] = useState<string[]>([]);

  const expandedTasks = controlledExpandedTasks ?? internalExpandedTasks;

  const toggleTask = (taskId: string) => {
    const newExpanded = expandedTasks.includes(taskId)
      ? expandedTasks.filter((id) => id !== taskId)
      : [...expandedTasks, taskId];

    if (onExpandChange) {
      onExpandChange(newExpanded);
    } else {
      setInternalExpandedTasks(newExpanded);
    }
  };

  const truncateText = (text: string, maxLength: number = 18) => {
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  const isTaskSelected = (taskId: string) => {
    return selectedTask?.taskId === taskId;
  };

  return (
    <div className="w-full h-full overflow-y-auto overflow-x-hidden border-r border-gray-200 flex flex-col">
      <div className="h-[60px] border-b border-gray-200 flex items-center justify-between px-4 py-4 bg-white">
        <h3 className="text-[16px] font-semibold text-gray-900">Task Name</h3>
        <div className="flex items-center gap-10">
           {/* Space for icons to align with rows */}
        </div>
      </div>

      <div className="flex-1 pb-10">
        {tasks?.map((task) => {
          const isExpanded = expandedTasks.includes(task?.id);
          const isSelected = isTaskSelected(task?.id);

          return (
            <div key={task?.id} className="border-b border-gray-100">
              <div
                className="h-[44px] flex items-center gap-2 px-3 hover:bg-opacity-80 cursor-pointer transition-colors"
                style={{ backgroundColor: `${task?.status?.color}20` }}
                onClick={() => {
                  toggleTask(task?.id);
                  onTaskSelect?.(task?.id);
                }}
              >
                {/* Selection indicator */}
                {isSelected ? (
                  <div className="shrink-0 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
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

                <span className="text-sm text-gray-900 font-medium flex-1 min-w-0 truncate">
                  {truncateText(task?.name)}
                </span>

                <div className="flex items-center gap-2">
                  <div className="shrink-0 relative group">
                    <AiOutlineDash className="w-5 h-5 text-gray-600" />
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                      {task?.priority || "Normal"}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors">
                      <EmailSVGComponent className="w-4 h-4" color={"#09090B"} />
                    </button>
                    <button className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors">
                      <RemainderSVGComponent className="w-4 h-4" />
                    </button>
                    <button className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors">
                      <ArrowReturnLeftSVGComponent className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="bg-gray-50">
                   <div className="h-[44px] flex items-center gap-2 px-3 pl-11 hover:bg-gray-100 cursor-pointer transition-colors text-sm text-gray-500 italic">
                    Loading subtasks...
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GanttTaskList;
