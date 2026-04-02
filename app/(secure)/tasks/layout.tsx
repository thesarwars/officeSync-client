"use client";

import React from "react";
import CreateTaskModal from "@/components/shared/TaskModal/CreateTaskWithAllFieldsModal";
import CreateTaskDrawer from "@/components/shared/TaskModal/CreateTaskDrawerWithAllFields";
import TaskHeader from "@/components/modules/dashboard/allTasks/TaskHeader";
import TaskToolbar from "@/components/modules/dashboard/allTasks/TaskToolbar";
import { TaskProvider, useTask } from "@/components/modules/dashboard/allTasks/components/TaskContext";
import { usePathname, useRouter } from "next/navigation";

const TasksLayoutContent = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const {
    setIsDrawerOpen,
    isDrawerOpen,
    setStatusFilter,
    statusFilter,
    setPriorityFilter,
    priorityFilter,
    setSortBy,
    sortBy,
    statuses,
    projectFilter,
    setProjectFilter,
    projectIdFromUrl,
    parentTaskIdFromUrl,
    taskIdFromUrl,
    deletedOnly,
    setDeletedOnly,
  } = useTask();

  const activeView = pathname.split("/").pop() || "list";

  const handleViewChange = (view: string) => {
    router.push(`/tasks/${view}`);
  };

  return (
    <div className="flex flex-col h-full px-4 md:px-6 pt-20 md:pt-0 bg-gray-50 overflow-hidden">
      <div className="shrink-0">
        <TaskHeader 
          onCreateTask={() => setIsDrawerOpen(true)} 
          taskIdFromUrl={taskIdFromUrl}
        />
      </div>

      <div className="shrink-0 bg-gray-50 pb-4">
        <TaskToolbar
          activeView={activeView}
          onViewChange={handleViewChange}
          onStatusChange={setStatusFilter}
          currentStatus={statusFilter}
          onPriorityChange={setPriorityFilter}
          currentPriority={priorityFilter}
          onSortChange={setSortBy}
          currentSort={sortBy}
          statuses={statuses}
          currentProject={projectFilter}
          onProjectChange={setProjectFilter}
          projectIdFromUrl={projectIdFromUrl}
          parentTaskIdFromUrl={parentTaskIdFromUrl}
          taskIdFromUrl={taskIdFromUrl}
          deletedOnly={deletedOnly}
          onDeletedOnlyChange={setDeletedOnly}
        />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        {children}
      </div>
 
      {/* Modal for md and larger screens */}
      {isDrawerOpen && (
        <div className="hidden md:block">
          <CreateTaskModal 
            isOpen={isDrawerOpen} 
            onClose={() => setIsDrawerOpen(false)} 
            projectId={projectIdFromUrl || undefined}
            parentTaskId={parentTaskIdFromUrl || undefined}
          />
        </div>
      )}
 
      {/* Drawer for sm and xs screens */}
      {isDrawerOpen && (
        <div className="block md:hidden">
          <CreateTaskDrawer 
            isOpen={isDrawerOpen} 
            onClose={() => setIsDrawerOpen(false)} 
            projectId={projectIdFromUrl || undefined}
            parentTaskId={parentTaskIdFromUrl || undefined}
          />
        </div>
      )}
    </div>
  );
};

const TasksLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <TaskProvider>
            <TasksLayoutContent>{children}</TasksLayoutContent>
        </TaskProvider>
    );
};

export default TasksLayout;