"use client";
import React, { useState, useCallback } from "react";
import { toast } from "sonner";

import { TaskStatus } from "@/types/tasks/Tasks";
import { useDeleteTaskMutation, useRestoreTaskMutation } from "@/lib/api/tasksApi";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { useTaskActions } from "../allTasks/TaskDataContext";

import TaskStatusGroup from "./tasks-table/TaskStatusGroup";

interface TasksTableProps {
    statuses: TaskStatus[];
    projectId?: string;
    parentTaskId?: string;
    sortBy?: string;
    sortOrder?: string;
    priorityFilter?: string;
    hideActions?: boolean;
    isMyView?: boolean;
    isLoading?: boolean;
    deletedOnly?: boolean;
}

const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { 
        month: "short", 
        day: "numeric",
        timeZone: "UTC" 
    });
};

const getStatusBgColor = (color: string) => {
    return { backgroundColor: `${color}10` };
};

const getStatusDotColor = (color: string) => {
    return { backgroundColor: color };
};

const TasksTableLists = ({ 
    statuses, 
    projectId, 
    parentTaskId,
    sortBy, 
    sortOrder, 
    priorityFilter, 
    hideActions,
    isMyView,
    isLoading,
    deletedOnly
}: TasksTableProps) => {
    //console.log("🎨 [Render] TasksTable")
    // Use collapsedStatus instead of expandedStatus to allow default expansion without useEffect.
    const [collapsedStatus, setCollapsedStatus] = useState<Record<string, boolean>>({});

    // Delete task state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<{ id: string; name: string } | null>(null);
    const { removeTask } = useTaskActions();
    const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();
    const [restoreTask] = useRestoreTaskMutation();

    const toggleStatus = useCallback((statusId: string) => {
        setCollapsedStatus((prev) => ({
            ...prev,
            [statusId]: !prev[statusId],
        }));
    }, []);

    const handleDeleteTask = useCallback((id: string, name: string) => {
        setTaskToDelete({ id, name });
        setIsDeleteModalOpen(true);
    }, []);

    const handleRestoreTask = useCallback(async (id: string, name: string) => {
        try {
            await restoreTask(id).unwrap();
            toast.success(`Task "${name}" restored successfully`);
        } catch (error) {
            console.error('Failed to restore task:', error);
            toast.error('Failed to restore task. Please try again.');
        }
    }, [restoreTask]);

    const confirmDelete = useCallback(async (deleteSubTasks?: boolean) => {
        if (!taskToDelete) return;

        try {
            await deleteTask({ id: taskToDelete.id, deleteSubTasks }).unwrap();
            
            removeTask(taskToDelete.id);

            toast.success(`Task "${taskToDelete?.name}" archived successfully`);
            setIsDeleteModalOpen(false);
            setTaskToDelete(null);
        } catch (error) {
            console.error('Failed to archive task:', error);
            toast.error('Failed to archive task. Please try again.');
        }
    }, [taskToDelete, deleteTask, removeTask]);



    return (
        <div className="w-full">
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="text-gray-500 font-medium">Fetching tasks...</p>
                </div>
            ) : (
                statuses?.map((status) => (
                    <TaskStatusGroup
                        key={status?.id}
                        status={status}
                        projectId={projectId}
                        parentTaskId={parentTaskId}
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        priorityFilter={priorityFilter}
                        isExpanded={!collapsedStatus[status?.id]}
                        onToggleStatus={toggleStatus}
                        formatDate={formatDate}
                        getStatusDotColor={getStatusDotColor}
                        getStatusBgColor={getStatusBgColor}
                        onDeleteTask={handleDeleteTask}
                        hideActions={hideActions}
                        isMyView={isMyView}
                        deletedOnly={deletedOnly}
                        onRestoreTask={handleRestoreTask}
                    />
                ))
            )}

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Archive Task"
                message={`Are you sure you want to archive "${taskToDelete?.name}"? This action will archive the task and you can restore it later from Archive Tasks.`}
                checkboxLabel="Also archive all sub-tasks associated with this task"
                isLoading={isDeleting}
            />
        </div>
    );
};

export default TasksTableLists;
