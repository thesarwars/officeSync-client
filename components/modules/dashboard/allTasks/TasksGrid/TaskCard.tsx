"use client";
import React from "react";
import { useDraggable } from "@dnd-kit/core";
import Image from "next/image";
import TasksSVGComponent from "@/public/assets/dashboard-svg/Tasks";
import { FaArrowRight } from "react-icons/fa";
import { Status, Task } from "./TaskBoard";
import { getColorClasses } from "@/components/shared/getColorUtilityClasses";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";
import { CgBorderStyleDashed } from "react-icons/cg";
import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";
import TeamWorkSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/TeamWork";

interface TaskCardProps {
  task: Task;
  status?: Status;
  isDragging?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  status = {},
  isDragging = false,
}) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id,
  });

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

  const colorClasses = getColorClasses(status.color ?? "");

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
              className={`w-3 h-3 rounded-full border-2 ${colorClasses.border} ${colorClasses.bg}`}
            >
              <div
                className={`w-full h-full rounded-full ${colorClasses.dot}`}
              />
            </div>
            <p className="text-sm text-gray-950 font-medium">{task.taskName}</p>
          </div>
          <div className="flex items-center gap-1">
            <TasksSVGComponent />
            <span className="text-base text-gray-600">{task.tasks}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-xs flex items-center gap-2">
              Sub Task of{" "}
              <span className="inline-block bg-[#a3e634] rounded-full w-3 h-3"></span>
              <span className="text-gray-500 font-medium">TEA-7</span>{" "}
              <span className="text-gray-950">1st task created</span>
            </p>
          </div>
          <Image src={task.member} alt="Member" width={20} height={20} />
        </div>

        <div className="flex items-center gap-2">
          <DateSVGComponent />
          <span className="text-sm text-gray-600">
            {formatDate(task.fromDate)}
          </span>
          <FaArrowRight className="w-3 h-3 text-gray-400" />
          <DateSVGComponent color={"#2563eb"} />
          <span className="text-sm text-gray-600">
            {formatDate(task.toDate)}
          </span>
        </div>

        {/* Third Row: Icons and Avatar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src={task.projectIcon}
              alt={task.projectName}
              width={20}
              height={20}
              className="w-5 h-5"
            />
            <span className="font-medium text-gray-900">
              {task.projectName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <LabelSVGComponent color="#2563eb" />
            <CgBorderStyleDashed className="w-5 h-5" />
            <TeamWorkSVGComponent color="#2563eb" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
