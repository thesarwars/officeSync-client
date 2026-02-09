"use client";
import React, { useState } from "react";
import { toast } from "sonner";

import { TaskStatus } from "@/types/tasks/Tasks";
import { useDeleteTaskMutation } from "@/lib/api/tasksApi";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { useTaskData } from "../allTasks/TaskDataContext";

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

const TasksTable: React.FC<TasksTableProps> = ({ 
    statuses, 
    projectId, 
    sortBy, 
    sortOrder, 
    priorityFilter, 
    hideActions,
    isMyView,
    isLoading
}) => {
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
    const { removeTask, tasksByStatus } = useTaskData();
    const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

    const toggleStatus = (statusId: string) => {
        setExpandedStatus((prev) => ({
            ...prev,
            [statusId]: !prev[statusId],
        }));
    };

    const handleDeleteTask = (id: string, name: string) => {
        setTaskToDelete({ id, name });
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!taskToDelete) return;

        try {
            await deleteTask(taskToDelete.id).unwrap();
            
            // Find which status this task belonged to and remove it from context
            Object.keys(tasksByStatus).forEach(statusId => {
                const belongsToStatus = tasksByStatus[statusId].data.some(t => t.id === taskToDelete.id);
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
    };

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

export default TasksTable;
