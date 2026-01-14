"use client";
import React, { useState } from "react";
import { toast } from "sonner";

import { Task } from "@/types/tasks/Tasks";
import { useDeleteTaskMutation } from "@/lib/api/tasksApi";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";

import TaskStatusGroup from "./tasks-table/TaskStatusGroup";

interface TasksTableProps {
    data: Task[];
    hideActions?: boolean;
}

const TasksTable: React.FC<TasksTableProps> = ({ data, hideActions }) => {
    // console.log("TasksTable data", data);
    // console.log("TasksTable data length", data.length);
    // Group tasks by status
    const groupedTasks = data.reduce((acc, task) => {
        const statusName = task.status?.name || "Unassigned";
        if (!acc[statusName]) {
            acc[statusName] = {
                color: task.status?.color || "#71717A",
                tasks: [],
            };
        }
        acc[statusName].tasks.push(task);
        return acc;
    }, {} as Record<string, { color: string; tasks: Task[] }>);

    // State for expanded status groups
    const [expandedStatus, setExpandedStatus] = useState<Record<string, boolean>>(
        Object.keys(groupedTasks).reduce((acc, status) => {
            acc[status] = true;
            return acc;
        }, {} as Record<string, boolean>)
    );

    // Delete task state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<{ id: string; name: string } | null>(null);
    const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

    const toggleStatus = (statusName: string) => {
        setExpandedStatus((prev) => ({
            ...prev,
            [statusName]: !prev[statusName],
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
            toast.success(`Task "${taskToDelete.name}" deleted successfully`);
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
            {Object.entries(groupedTasks).map(([statusName, { color, tasks }]) => (
                <TaskStatusGroup
                    key={statusName}
                    statusName={statusName}
                    color={color}
                    tasks={tasks}
                    isExpanded={expandedStatus[statusName]}
                    onToggleStatus={toggleStatus}
                    formatDate={formatDate}
                    getStatusDotColor={getStatusDotColor}
                    getStatusBgColor={getStatusBgColor}
                    onDeleteTask={handleDeleteTask}
                    hideActions={hideActions}
                />
            ))}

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
