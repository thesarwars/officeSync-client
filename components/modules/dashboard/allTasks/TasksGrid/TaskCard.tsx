"use client";
import React, { useMemo } from "react";
import { useDraggable } from "@dnd-kit/core";
import Image from "next/image";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import { FaArrowRight } from "react-icons/fa";
import { Task, TaskStatus } from "@/types/tasks/Tasks";
import { useGetSubTasksQuery } from "@/lib/api/tasksApi";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";
import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";
import TeamWorkSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/TeamWork";
import { BsInfoSquare } from "react-icons/bs";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";

interface TaskCardProps {
  task: Task;
  status: TaskStatus;
  isDragging?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  status,
  isDragging = false,
}) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id,
  });

  const { data: subTasks } = useGetSubTasksQuery(task.id);

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const ProjectIcon = useMemo(() => {
    const iconName = task.project?.icon;
    if (!iconName) return null;
    return getLibraryIcon(iconName);
  }, [task.project?.icon]);

  const TeamIcon = useMemo(() => {
    const iconName = task?.team?.icon;
    if (!iconName) return null;
    return getTeamIcon(iconName);
  }, [task.team?.icon]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`w-full border border-gray-200 p-3 rounded-lg bg-white cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full border-2"
              style={{ backgroundColor: status?.color, borderColor: `${status?.color}30` }}
            >
              <div
                className="w-full h-full rounded-full"
                style={{ backgroundColor: status?.color }}
              />
            </div>
            <p className="text-sm text-gray-950 font-medium line-clamp-1">{task.name}</p>
          </div>
          <div className="flex items-center gap-1">
            <TasksSVGComponent />
            <span className="text-sm text-gray-600 font-medium">
              {subTasks?.length || 0}
            </span>
          </div>
        </div>

        {task.parentTaskIdentifier && task.parentTaskIdentifier !== "None" && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-[12px] flex items-center gap-1.5 flex-wrap">
                Sub Task of{" "}
                {/* <span className="inline-block bg-[#a3e634] rounded-full w-2 h-2"></span>
                <span className="text-gray-500 font-medium">TEA-7</span>{" "} */}
                <span className="text-gray-950 truncate max-w-[120px]">
                  {task.parentTaskIdentifier}
                </span>
              </p>
            </div>
            {task.assignees?.[0]?.avatarUrl ? (
              <Image
                src={task.assignees[0].avatarUrl}
                alt="Assignee"
                width={20}
                height={20}
                className="rounded-full w-5 h-5"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-600 font-bold">
                {task.assignees?.[0]?.displayName?.[0] || "?"}
              </div>
            )}
          </div>
        )}

        {!task.parentTaskIdentifier || task.parentTaskIdentifier === "None" ? (
           <div className="flex items-center justify-between">
             <p className="text-gray-500 text-[12px] flex items-center gap-1.5">
               Main Task
             </p>
             {task.assignees?.[0]?.avatarUrl ? (
              <Image
                src={task.assignees[0].avatarUrl}
                alt="Assignee"
                width={20}
                height={20}
                className="rounded-full w-5 h-5"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-600 font-bold">
                {task.assignees?.[0]?.displayName?.[0] || "?"}
              </div>
            )}
           </div>
        ) : null}

        <div className="flex items-center gap-2">
          <DateSVGComponent />
          <span className="text-[11px] text-gray-600">
            {task.startDate ? formatDate(task.startDate) : "---"}
          </span>
          <FaArrowRight className="w-2.5 h-2.5 text-gray-400" />
          <DateSVGComponent color={"#2563eb"} />
          <span className="text-[11px] text-gray-600">
            {task.endDate ? formatDate(task.endDate) : "---"}
          </span>
        </div>

        {/* Third Row: Icons and Avatar */}
        <div className="flex items-center justify-between pt-1 border-t border-gray-50">
          <div className="flex items-center gap-2 overflow-hidden">
            {ProjectIcon ? (
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                {React.createElement(ProjectIcon, { className: "w-4 h-4 text-gray-700" })}
              </div>
            ) : (
              <div className="w-5 h-5 bg-gray-100 rounded flex items-center justify-center shrink-0" />
            )}
            <span className="font-medium text-xs text-gray-900 truncate">
              {task.project?.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {task.label && (
              <div className="relative group/label">
                <LabelSVGComponent color={task.label.color} className="w-4 h-4 cursor-help" />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover/label:block bg-gray-900 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap z-50">
                  {task.label?.name}
                </div>
              </div>
            )}
            <div className="relative group/priority">
              <BsInfoSquare className="w-4 h-4 text-blue-600 cursor-help" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover/priority:block bg-gray-900 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap z-50 capitalize">
                {task.priority }
              </div>
            </div>
            {task?.team && (
              <div className="relative group/team">
                {TeamIcon ? (
                  React.createElement(TeamIcon, { className: "w-4 h-4 text-blue-600 cursor-help" })
                ) : (
                  <TeamWorkSVGComponent color="#2563eb" className="w-4 h-4 cursor-help" />
                )}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover/team:block bg-gray-900 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap z-50">
                  {task.team?.name}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
