"use client";
import React, { useState, useCallback } from "react";
import { toast } from "sonner";

import { TaskStatus } from "@/types/tasks/Tasks";
import { useDeleteTaskMutation } from "@/lib/api/tasksApi";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { useTaskActions } from "../allTasks/TaskDataContext";
import { Task } from "@/types/tasks/Tasks";

import TaskStatusGroup from "./tasks-table/TaskStatusGroup";

interface TasksTableProps {
    statuses: TaskStatus[];
    projectId?: string;
    sortBy?: string;
    sortOrder?: string;
    priorityFilter?: string;
    hideActions?: boolean;
    isMyView?: boolean;
    isLoading?: boolean;
}

const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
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
    sortBy, 
    sortOrder, 
    priorityFilter, 
    hideActions,
    isMyView,
    isLoading
}: TasksTableProps) => {
    //console.log("🎨 [Render] TasksTable")
    // State for expanded status groups
    const [expandedStatus, setExpandedStatus] = useState<Record<string, boolean>>(
        statuses?.reduce((acc, status) => {
            acc[status.id] = false;
            return acc;
        }, {} as Record<string, boolean>) || {}
    );

    // Delete task state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<{ id: string; name: string } | null>(null);
    const { removeTask, getTasksByStatus } = useTaskActions();
    const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

    const toggleStatus = useCallback((statusId: string) => {
        setExpandedStatus((prev) => ({
            ...prev,
            [statusId]: !prev[statusId],
        }));
    }, []);

    const handleDeleteTask = useCallback((id: string, name: string) => {
        setTaskToDelete({ id, name });
        setIsDeleteModalOpen(true);
    }, []);

    const confirmDelete = useCallback(async () => {
        if (!taskToDelete) return;

        try {
            await deleteTask(taskToDelete.id).unwrap();
            
            // Find which status this task belonged to and remove it from context
            const currentTasksByStatus = getTasksByStatus();
            Object.keys(currentTasksByStatus).forEach(statusId => {
                const belongsToStatus = currentTasksByStatus[statusId].data.some((t: Task) => t.id === taskToDelete.id);
                if (belongsToStatus) {
                    removeTask(taskToDelete.id, statusId);
                }
            });

            toast.success(`Task "${taskToDelete?.name}" deleted successfully`);
            setIsDeleteModalOpen(false);
            setTaskToDelete(null);
        } catch (error) {
            console.error('Failed to delete task:', error);
            toast.error('Failed to delete task. Please try again.');
        }
    }, [taskToDelete, deleteTask, getTasksByStatus, removeTask]);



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
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        priorityFilter={priorityFilter}
                        isExpanded={!!expandedStatus[status?.id]}
                        onToggleStatus={toggleStatus}
                        formatDate={formatDate}
                        getStatusDotColor={getStatusDotColor}
                        getStatusBgColor={getStatusBgColor}
                        onDeleteTask={handleDeleteTask}
                        hideActions={hideActions}
                        isMyView={isMyView}
                    />
                ))
            )}

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Task"
                message={`Are you sure you want to delete "${taskToDelete?.name}"? This action cannot be undone.`}
                isLoading={isDeleting}
            />
        </div>
    );
};

export default TasksTableLists;
