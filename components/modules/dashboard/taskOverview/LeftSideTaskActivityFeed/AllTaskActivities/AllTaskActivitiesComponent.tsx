/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { Task } from "@/types/tasks/Tasks";
import { useUpdateTaskMutation, useGetSubTasksQuery, useCreateTaskMutation } from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useProjectActions } from "@/components/modules/dashboard/allProjects/ProjectDataContext";

import SubtaskSection from "./SubtaskSection";
import ActivityTaskHeader from "./ActivityTaskHeader";

// Lazy-load CreateSubtaskForm so its internal API calls don't fire on initial page load
const CreateSubtaskForm = dynamic(
  () => import("./CreateSubtaskForm"),
  { ssr: false }
);

interface AllTaskActivitiesComponentProps {
  task: Task;
}

const AllTaskActivitiesComponent = ({ task }: AllTaskActivitiesComponentProps) => {
  const [isSubtaskOpen, setIsSubtaskOpen] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Mutations and queries
  const { triggerRefresh: triggerProjectRefresh } = useProjectActions();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();
  const { data: subtasksResponse, isLoading: isLoadingSubtasks, error: subtasksError } = useGetSubTasksQuery(task.id);
  const [createTask, { isLoading: isCreatingSubtask }] = useCreateTaskMutation();

  const subtasks = subtasksResponse || [];
 

  const handleUpdateCurrentTask = async (data: {
    name?: string;
    summary?: string;
    files: File[];
  }) => {
    try {
      // Comment out file upload for now
      // if (data.files.length > 0) {
      //   // Handle file upload
      // }

      const payload: any = {};
      if (data?.name !== undefined && data?.name !== task?.name) {
        payload.name = data?.name;
      }
      if (data?.summary !== undefined && data?.summary !== task?.shortSummary) {
        payload.shortSummary = data?.summary;
      }

      // Check if there are any changes to avoid redundant API calls
      if (Object.keys(payload).length === 0 && data?.files?.length === 0) {
        return;
      }

      await updateTask({
        id: task.id,
        data: payload,
      }).unwrap();

      toast.success("Task updated successfully");
    } catch (error) {
      console.error("Failed to update task:", error);
      toast.error("Failed to update task. Please try again.");
    }
  };

  const handleCreateSubtask = async (data: any) => {
    try {
      // Comment out file upload for now
      // if (data.files && data.files.length > 0) {
      //   // Handle file upload
      // }

      await createTask({
        ...data,
        projectId: task?.project?.id || null,
        parentTaskId: task?.id || null,
      }).unwrap();

      if (task?.project?.id) {
        triggerProjectRefresh();
      }

      toast.success("Subtask created successfully");
      setShowCreateForm(false);
    } catch (error) {
      console.error("Failed to create subtask:", error);
      toast.error("Failed to create subtask. Please try again.");
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-white overflow-x-auto">
      <ActivityTaskHeader
        task={task}
        onNewSubtask={() => setShowCreateForm(true)}
        onUpdateTask={handleUpdateCurrentTask}
        isUpdating={isUpdating}
      />

      {showCreateForm && (
        <CreateSubtaskForm
          onSubmit={handleCreateSubtask}
          onClose={() => setShowCreateForm(false)}
          isCreating={isCreatingSubtask}
          task={task}
        />
      )}

      <div>
        {isLoadingSubtasks ? (
          <div className="flex items-center justify-center p-8">
            <LoadingSpinner />
          </div>
        ) : subtasksError ? (
          <div className="p-8 text-center">
            <p className="text-red-600">Failed to load subtasks</p>
          </div>
        ) : (
          <SubtaskSection
            isOpen={isSubtaskOpen}
            onToggle={() => setIsSubtaskOpen(!isSubtaskOpen)}
            onNewSubtask={() => setShowCreateForm(true)}
            subtasks={subtasks}
          />
        )}
      </div>
    </div>
  );
};

export default AllTaskActivitiesComponent;
