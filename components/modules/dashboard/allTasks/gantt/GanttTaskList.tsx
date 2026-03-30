"use client";
import React, { memo, useCallback } from "react";
import { AiOutlineDash } from "react-icons/ai";
import { BsCopy } from "react-icons/bs";
import { toast } from "sonner";
import { Task } from "@/types/tasks/Tasks";

interface GanttTaskListProps {
  tasks: Task[];
  selectedTaskId: string | null;
  onTaskSelect: (taskId: string) => void;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasMore: boolean;
  observerRef: React.RefObject<HTMLDivElement> | ((node: HTMLDivElement | null) => void) | null;
  ganttLoading?: boolean;
}

const truncateText = (text: string, maxLength = 18) =>
  text?.length > maxLength ? text.slice(0, maxLength) + "..." : text;

// ── Single task row ───────────────────────────────────────────────────────────

const TaskItem = memo(({
  task,
  isSelected,
  onSelect,
  onCopy,
  ganttLoading,
}: {
  task: Task;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onCopy: (id: string) => void;
  ganttLoading?: boolean;
}) => (
  <div className="border-b border-gray-100">
    <div
      className="h-[44px] flex items-center gap-2 px-3 cursor-pointer transition-colors hover:opacity-80"
      style={{ backgroundColor: `${task?.status?.color}20` }}
      onClick={() => onSelect(task.id)}
    >
      {/* Selection indicator */}
      {isSelected ? (
        <div className="shrink-0 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
          {ganttLoading ? (
            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
      ) : (
        <div className="shrink-0 w-5 h-5 rounded-full border-2 border-gray-300 bg-white" />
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

        <div className="shrink-0 relative group">
          <button
            className="w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onCopy(task.id);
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
));

TaskItem.displayName = "TaskItem";

// ── GanttTaskList (pure rendering) ───────────────────────────────────────────

const GanttTaskList = ({
  tasks,
  selectedTaskId,
  onTaskSelect,
  isLoading,
  isFetchingNextPage,
  hasMore,
  observerRef,
  ganttLoading,
}: GanttTaskListProps) => {
  const handleCopyTaskUrl = useCallback((taskId: string) => {
    const url = `${window.location.origin}/task/${taskId}`;
    navigator.clipboard.writeText(url).then(() =>
      toast.success("Task URL copied to clipboard")
    );
  }, []);

  return (
    <div className="w-full h-full border-r border-gray-200 flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <div className="h-[60px] border-b border-gray-200 flex items-center justify-between px-4 py-4 bg-white sticky top-0 z-10 shrink-0">
        <h3 className="text-[16px] font-semibold text-gray-900">Task Name</h3>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-auto scrollbar-thin">
        {/* Task rows */}
        {tasks?.map((task) => (
          <TaskItem
            key={task?.id}
            task={task}
            isSelected={selectedTaskId === task?.id}
            onSelect={onTaskSelect}
            onCopy={handleCopyTaskUrl}
            ganttLoading={selectedTaskId === task.id ? ganttLoading : false}
          />
        ))}

        {/* Infinite scroll sentinel & indicators */}
        <div className="bg-white">
          {hasMore && observerRef && (
            <div
              key={tasks?.length}
              ref={observerRef as React.RefObject<HTMLDivElement>}
              className="h-1"
            />
          )}

          {isFetchingNextPage && (
            <div className="flex items-center justify-center py-4 bg-gray-50/10">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span className="ml-2 text-xs text-gray-500">Loading more tasks...</span>
            </div>
          )}

          {!hasMore && tasks?.length > 0 && (
            <div className="flex items-center justify-center py-4 text-gray-400 text-[10px] italic border-t border-gray-50">
              No more tasks to load
            </div>
          )}

          {isLoading && tasks?.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-500 italic">Loading tasks...</p>
            </div>
          )}

          {!isLoading && tasks?.length === 0 && (
            <div className="flex items-center justify-center py-20 text-sm text-gray-400 italic">
              No tasks on this project
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(GanttTaskList);