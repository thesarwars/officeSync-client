"use client";
import React, { memo, useMemo } from "react";
import Image from "next/image";
import { FaArrowRight } from "react-icons/fa";

import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";
import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";
import TeamWorkSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/TeamWork";

import { Task, TaskStatus } from "@/types/tasks/Tasks";
import { useGetLibraryIcon, useGetTeamIcon } from "@/hooks/useIcon";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";

interface TaskCardContentProps {
  task: Task;
  status: TaskStatus;
  isDragging: boolean;
  isDraggingSource: boolean;
  isMoving: boolean;
}

const TaskCardContent = memo(({
  task,
  status,
  isDragging,
  isDraggingSource,
  isMoving,
}: TaskCardContentProps) => {
//console.log(`📄 [Render] TaskCardContent: ${task?.name}`);

  const formatDate = (dateString: string) => {
    if (!dateString) return "---";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const ProjectIcon = useGetLibraryIcon(task.project?.icon);
  const TeamIcon = useGetTeamIcon(task.team?.icon);

  // Derive latest label from activeLabels
  const latestLabel = useMemo(() => {
    if (!task?.activeLabels || task?.activeLabels.length === 0) return null;
    return [...task.activeLabels].sort(
      (a, b) => new Date(b.activeFrom).getTime() - new Date(a.activeFrom).getTime()
    )[0];
  }, [task.activeLabels]);

  return (
    <div
      className={`w-full border border-gray-200 p-3 rounded-lg bg-white transition-all duration-200 ${
        isDraggingSource ? "opacity-40 border-dashed border-blue-400 cursor-grabbing" : ""
      } ${
        isMoving 
          ? "opacity-60 cursor-not-allowed animate-pulse shadow-inner border-blue-300 ring-1 ring-blue-100" 
          : "cursor-grab hover:shadow-md"
      } ${isDragging ? "opacity-100 shadow-xl ring-2 ring-blue-500 z-50 scale-[1.02] cursor-grabbing" : ""}`}
    >
      <div className="space-y-4">
        {/* First Row: Status and Name */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-3 h-3 rounded-full border-2 shrink-0"
              style={{ backgroundColor: status?.color, borderColor: `${status?.color}30` }}
            >
              <div
                className="w-full h-full rounded-full"
                style={{ backgroundColor: status?.color }}
              />
            </div>
            <p className="text-sm text-gray-950 font-medium line-clamp-1 truncate">{task?.name}</p>
          </div>
          <div className="flex items-center gap-1">
            <TasksSVGComponent />
            <span className="text-sm text-gray-600 font-medium">
              {task?.subTaskCount || 0}
            </span>
          </div>
        </div>

        {/* Second Row: Type/Parent */}
        <div className="flex items-center justify-between">
          <p className="text-gray-500 text-[12px] flex items-center gap-1.5 flex-wrap">
            {task?.parentTaskIdentifier && task?.parentTaskIdentifier !== "None" ? (
              <>
                Sub Task of{" "}
                <span className="text-gray-950 truncate max-w-[120px]">
                  {task?.parentTaskIdentifier}
                </span>
              </>
            ) : (
              "Main Task"
            )}
          </p>
        </div>

        {/* Third Row: Dates and Assignees */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DateSVGComponent />
            <span className="text-[11px] text-gray-600">
              {task?.startDate ? formatDate(task?.startDate) : "---"}
            </span>
            <FaArrowRight className="w-2.5 h-2.5 text-gray-400" />
            <DateSVGComponent color={"#2563eb"} />
            <span className="text-[11px] text-gray-600">
              {task?.endDate ? formatDate(task?.endDate) : "---"}
            </span>
          </div>

          <div className="flex -space-x-2 items-center">
            {task?.assignees?.slice(0, 2).map((member, idx) => (
              <div key={member?.id || `member-${idx}`} className="relative group/member">
                <div className="w-7 h-7 rounded-full border-2 border-white overflow-hidden bg-gray-100 flex items-center justify-center">
                  {member?.avatarUrl ? (
                    <Image
                      src={member?.avatarUrl}
                      alt={member?.displayName}
                      width={28}
                      height={28}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    // <div className="w-full h-full rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-600 font-bold">
                    //   {member?.displayName?.[0]}
                    // </div>
                     <UserIconSVGComponent className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/member:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {member?.displayName}
                </div>
              </div>
            ))}
            {task?.assignees && task?.assignees?.length > 3 && (
              <div className="w-7 h-7 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[9px] font-medium text-gray-600 relative z-10">
                +{task.assignees.length - 3}
              </div>
            )}
          </div>
        </div>

        {/* Fourth Row: Project, Label, Priority, Team */}
        <div className="flex items-center justify-between pt-1 border-t border-gray-50">
          <div className="flex items-center gap-2 overflow-hidden">
            {ProjectIcon && (
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                {React.createElement(ProjectIcon, { className: "w-4 h-4 text-gray-700" })}
              </div>
            )}
            <span className="font-medium text-xs text-gray-900 truncate">
              {task?.project?.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {latestLabel && (
              <div className="relative group/label">
                <LabelSVGComponent color={latestLabel?.color} className="w-4 h-4" />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover/label:block bg-gray-900 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap z-50">
                  {latestLabel?.name}
                </div>
              </div>
            )}
            {task?.team && (
              <div className="relative group/team">
                {TeamIcon ? (
                  React.createElement(TeamIcon, { className: "w-4 h-4 text-blue-600" })
                ) : (
                  <TeamWorkSVGComponent color="#2563eb" className="w-4 h-4" />
                )}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover/team:block bg-gray-900 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap z-50">
                  {task?.team?.name}
                </div>
              </div>
            )}
            <div className="bg-gray-900 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap capitalize font-medium">
              {task?.priority}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

TaskCardContent.displayName = "TaskCardContent";

export default TaskCardContent;
