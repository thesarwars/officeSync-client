/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Task } from "@/types/tasks/Tasks";
import { useUpdateTaskMutation, useGetSubTasksQuery, useCreateTaskMutation } from "@/lib/api/tasksApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

import SubtaskSection from "./SubtaskSection";
import CreateSubtaskForm from "./CreateSubtaskForm";
import ActivityTaskHeader from "./ActivityTaskHeader";

interface AllTaskActivitiesComponentProps {
  task: Task;
}

const AllTaskActivitiesComponent: React.FC<AllTaskActivitiesComponentProps> = ({ task }) => {
  const [isSubtaskOpen, setIsSubtaskOpen] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Mutations and queries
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

      await updateTask({
        id: task.id,
        data: {
          name: data?.name || null,
          shortSummary: data?.summary || null,
        },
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
