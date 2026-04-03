"use client";
import React, { useState, memo } from "react";
import { useDroppable } from "@dnd-kit/core";
import { FiPlus } from "react-icons/fi";
import { TaskStatus } from "@/types/tasks/Tasks";
import CreateTaskModal from "../../../../shared/TaskModal/CreateTaskWithAllFieldsModal";
import CreateTaskDrawer from "../../../../shared/TaskModal/CreateTaskDrawerWithAllFields";
import TaskCard from "./TaskCard";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useTaskStatusData } from "@/hooks/tasks/useTaskStatusData";

interface TaskColumnProps {
  status: TaskStatus;
  projectId?: string;
  parentTaskId?: string;
  sortBy?: string;
  sortOrder?: string;
  priorityFilter?: string;
  borderColor?: string;
}

// ─── Column Body ──────────────────────────────────────────────────────────────
// Contains all expensive rendering: data fetching, task list, infinite scroll.
// Wrapped in React.memo so it only re-renders when its own data changes.
// It does NOT call useDroppable, so the dnd-kit pointer-move events
// do NOT reach this component during a drag.
const TaskColumnBody = memo(({
  status,
  projectId,
  parentTaskId,
  sortBy,
  sortOrder,
  priorityFilter,
  borderColor,
}: TaskColumnProps) => {
   //console.log(`🎨 [Render] TaskColumnBody: ${status.name}`);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { 
    tasks: rawTasks, 
    hasMore, 
    isFetching, 
    isLoading, 
    fetchNextPage, 
    isFetchingNextPage 
  } = useTaskStatusData({
    statusId: status.id,
    projectId,
    parentTaskId,
    limit: 12,
    sortBy,
    sortOrder,
    priority: priorityFilter,
  });

  const { observerRef } = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore,
    isLoading: isFetching || isLoading,
  });

  const tasks = rawTasks;

  return (
    <div
      className="w-80 p-4 bg-white rounded-lg shadow-md border-t-2 shrink-0 h-full flex flex-col"
      style={{ borderTopColor: borderColor }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div
          className="flex items-center gap-2 px-3 py-1 rounded-full border shrink-0"
          style={{ backgroundColor: `${status?.color}15`, borderColor: `${status?.color}30` }}
        >
          <div
            className="w-3 h-3 rounded-full border-2"
            style={{ backgroundColor: status?.color, borderColor: `${status?.color}30` }}
          >
            <div className="w-full h-full rounded-full" style={{ backgroundColor: status?.color }} />
          </div>
          <span
            className="text-sm font-semibold flex items-center gap-2"
            style={{ color: status?.color }}
          >
            {status?.name}
            <span
              className="text-white rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold"
              style={{ backgroundColor: status?.color }}
            >
              {tasks?.length}
            </span>
          </span>
        </div>
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <FiPlus className="w-4 h-4 text-[#2563eb]" />
        </button>
      </div>

      {/* tasks */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-200">
        {tasks?.map((task) => (
          <TaskCard key={task?.id} task={task} status={status} />
        ))}
        
        {/* Infinite Scroll Sentinel & Indicators */}
        <div className="pt-1">
            {hasMore && <div key={tasks?.length} ref={observerRef} className="h-1" />}
            
            {isFetchingNextPage && (
                <div className="flex items-center justify-center py-2">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span className="ml-2 text-[10px] text-gray-500 font-medium">Loading more tasks...</span>
                </div>
            )}

            {!hasMore && tasks?.length > 0 && (
                <div className="flex items-center justify-center py-2 text-gray-400 text-[9px] italic border-t border-gray-50 uppercase tracking-wider">
                    No more tasks
                </div>
            )}

            {(isLoading || isFetching) && tasks?.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-gray-500 font-medium italic">Preparing column...</span>
                </div>
            )}

            {!isLoading && !isFetching && tasks?.length === 0 && (
                <div className="flex items-center justify-center py-10 text-xs text-gray-400 italic font-medium">
                    Pull tasks here
                </div>
            )}
        </div>
      </div>

      {/* Modal for md and larger screens */}
      {isDrawerOpen && (
        <div className="hidden md:block">
          <CreateTaskModal
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            initialStatusId={status?.id}
            projectId={projectId}
            parentTaskId={parentTaskId}
          />
        </div>
      )}

      {/* Drawer for sm and xs screens */}
      {isDrawerOpen && (
        <div className="block md:hidden">
          <CreateTaskDrawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            initialStatusId={status?.id}
            projectId={projectId}
            parentTaskId={parentTaskId}
          />
        </div>
      )}
    </div>
  );
});

TaskColumnBody.displayName = "TaskColumnBody";

// ─── Column Shell ─────────────────────────────────────────────────────────────
// Thin wrapper that owns useDroppable(). This component WILL re-render during
// drag (because dnd-kit fires all droppable subscribers on every pointer-move),
// but since it renders nothing itself — just sets the ref on a div — this
// re-render is completely free. The expensive TaskColumnBody is shielded.
const TaskColumn = memo(({
  status,
  projectId,
  parentTaskId,
  sortBy,
  sortOrder,
  priorityFilter,
  borderColor,
}: TaskColumnProps) => {
   //console.log(`🎨 [Render] TaskColumn: ${status.name}`);
  const { setNodeRef } = useDroppable({
    id: status.id,
  });

  return (
    <div ref={setNodeRef} className="shrink-0">
      <TaskColumnBody
        status={status}
        projectId={projectId}
        parentTaskId={parentTaskId}
        sortBy={sortBy}
        sortOrder={sortOrder}
        priorityFilter={priorityFilter}
        borderColor={borderColor}
      />
    </div>
  );
});

TaskColumn.displayName = "TaskColumn";

export default TaskColumn;
