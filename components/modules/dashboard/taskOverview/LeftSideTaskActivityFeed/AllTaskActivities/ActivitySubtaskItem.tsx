
import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";
import { SubtaskItemProps } from "@/types/subtask/Subtask";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";

const SubtaskItem = ({ task }: SubtaskItemProps) => {
  // Helper function to format dates
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  };

  // Helper function to get initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };


  // Get project icon using useMemo
  const ProjectIcon = useMemo(() => {
    if (!task.project?.icon) return null;
    return getLibraryIcon(task.project.icon);
  }, [task.project]);

  return (
    <Link 
      href={`/task/${task?.id}`}
      className="min-h-[56px] border-b border-gray-200 px-3 sm:px-5 md:px-8 py-2 sm:py-0 flex items-center justify-between hover:bg-gray-50 cursor-pointer gap-3"
    >
      {/* Left side: Status color + Task name */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <span
          className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
          style={{ backgroundColor: task?.status?.color || "#gray" }}
        ></span>
        <span className="text-gray-950 text-sm sm:text-base font-medium whitespace-nowrap">
          {task?.name}
        </span>
      </div>

      {/* Right side: Label, Project, Dates, Assignees */}
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4 overflow-x-auto scrollbar-hide">
        {/* Labels badges */}
        {task?.labels && Array.isArray(task?.labels) && task?.labels?.map((label) => {
          const Icon = label?.icon ? getLibraryIcon(label?.icon) : null;
          return (
            <div 
              key={label?.id}
              className="flex items-center gap-1.5 sm:gap-2 border border-gray-200 hover:bg-blue-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm md:text-base text-gray-950 whitespace-nowrap shrink-0"
              style={{ borderColor: label?.color }}
            >
              {Icon && React.createElement(Icon, { 
                className: "w-4 h-4",
                style: { color: label?.color }
              })}
              <span style={{ color: label?.color }}>{label?.name}</span>
            </div>
          );
        })}

        {/* Project icon + name */}
        {task?.project && (
          <div className="flex items-center gap-1.5 sm:gap-2 border border-gray-200 hover:bg-blue-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm md:text-base text-gray-950 whitespace-nowrap shrink-0">
            {ProjectIcon && React.createElement(ProjectIcon, { 
              className: "w-4 h-4 text-gray-700"
            })}
            <span>{task?.project?.name}</span>
          </div>
        )}

        {/* Start Date */}
        {task?.startDate && (
          <div className="flex items-center gap-1.5 sm:gap-2 border border-gray-200 hover:bg-blue-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm md:text-base text-gray-950 whitespace-nowrap shrink-0">
            <DateSVGComponent className="w-4 h-4" />
            <span>{formatDate(task?.startDate)}</span>
          </div>
        )}

        {/* End Date */}
        {task?.endDate && (
          <div className="flex items-center gap-1.5 sm:gap-2 border border-gray-200 hover:bg-blue-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm md:text-base text-gray-950 whitespace-nowrap shrink-0">
            <DateSVGComponent className="w-4 h-4" />
            <span>{formatDate(task?.endDate)}</span>
          </div>
        )}

        {/* Assignees */}
        <div className="flex items-center -space-x-2 shrink-0">
          {task?.assignees && task?.assignees?.length > 0 ? (
            task?.assignees?.map((assignee) => (
              assignee?.avatarUrl ? (
                <Image
                  key={assignee?.id}
                  src={assignee?.avatarUrl}
                  alt={assignee?.displayName}
                  title={assignee?.displayName}
                  width={32}
                  height={32}
                  className="rounded-full border-2 border-white sm:w-10 sm:h-10"
                />
              ) : (
                <div 
                  key={assignee?.id}
                  className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-blue-600 text-white text-xs font-semibold rounded-full border-2 border-white"
                  title={assignee?.displayName}
                >
                  {getInitials(assignee?.displayName)}
                </div>
              )
            ))
          ) : null}
        </div>
      </div>
    </Link>
  );
};

export default SubtaskItem;
