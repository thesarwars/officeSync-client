import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaCaretDown } from "react-icons/fa6";
import { AiFillCaretRight } from "react-icons/ai";
import { BsInfoSquare, BsThreeDotsVertical } from "react-icons/bs";
import { AiOutlineDelete } from "react-icons/ai";
import Image from "next/image";
import LabelSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Label";
import DateSVGComponent from "@/public/assets/dashboard-svg/TasksIcon/Date";

import { Task } from "@/types/tasks/Tasks";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { useDeleteTaskMutation } from "@/lib/api/tasksApi";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { toast } from "sonner";

interface TasksTableProps {
    data: Task[];
}

const TasksTable: React.FC<TasksTableProps> = ({ data }) => {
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
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    const getStatusBgColor = (color: string) => {
        // Since we have hex codes, we can use them for background with opacity
        return { backgroundColor: `${color}10` }; // 10 is approx 6% opacity
    };

    const getStatusDotColor = (color: string) => {
        return { backgroundColor: color };
    };

    return (
        <div className="w-full">
            {Object.entries(groupedTasks).map(([statusName, { color, tasks }]) => (
                <div key={statusName}>
                    {/* Status Header Row */}
                    <div
                        className="h-9 flex items-center px-4 cursor-pointer hover:opacity-80 transition-opacity"
                        style={getStatusBgColor(color)}
                        onClick={() => toggleStatus(statusName)}
                    >
                        <div className="flex items-center gap-2">
                            {expandedStatus[statusName] ? (
                                <FaCaretDown className="w-4 h-4 text-gray-600" />
                            ) : (
                                <AiFillCaretRight className="w-4 h-4 text-gray-600" />
                            )}
                            <span
                                className="w-3 h-3 rounded-full"
                                style={getStatusDotColor(color)}
                            ></span>
                            <span className="text-sm font-medium text-gray-900">
                                {statusName} {tasks.length}
                            </span>
                        </div>
                    </div>

                    {/* Task Rows */}
                    {expandedStatus[statusName] &&
                        tasks.map((task) => {
                            const ProjectIcon = getLibraryIcon(task.project?.icon || "Briefcase");
                            return (
                                <TaskRow
                                    key={task.id}
                                    task={task}
                                    color={color}
                                    ProjectIcon={ProjectIcon}
                                    formatDate={formatDate}
                                    getStatusDotColor={getStatusDotColor}
                                    onDelete={handleDeleteTask}
                                />
                            );
                        })}
                </div>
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

interface TaskRowProps {
    task: Task;
    color: string;
    ProjectIcon: React.ComponentType<{ className?: string }> | null;
    formatDate: (dateString?: string) => string;
    getStatusDotColor: (color: string) => { backgroundColor: string };
    onDelete: (id: string, name: string) => void;
}

const TaskRow: React.FC<TaskRowProps> = ({
    task,
    color,
    ProjectIcon,
    formatDate,
    getStatusDotColor,
    onDelete
}) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const router = useRouter();

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsDropdownOpen(false);
        onDelete(task.id, task.name);
    };

    const handleRowClick = () => {
        router.push(`/task/${task.id}`);
    };

    return (
        <div 
            onClick={handleRowClick}
            className="h-[52px] border-b border-gray-200 flex items-center px-4 hover:bg-gray-50 transition-colors cursor-pointer"
        >
            {/* Left Side - Task Info */}
            <div className="flex items-center gap-3 flex-1 ml-6">
                <div className="relative group/priority">
                    <BsInfoSquare className="w-4 h-4 text-gray-400 shrink-0 cursor-pointer" />
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/priority:opacity-100 transition-opacity whitespace-nowrap z-50 capitalize">
                        {task.priority}
                    </div>
                </div>
                <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={getStatusDotColor(color)}
                ></span>
                <div className="flex items-center gap-2 text-sm text-gray-900">
                    <span className="font-medium">{task.name}</span>
                    {task.parentTaskIdentifier && (
                        <>
                            <span className="text-gray-400">›</span>
                            <span className="text-gray-600">{task.parentTaskIdentifier}</span>
                        </>
                    )}
                </div>
            </div>

            {/* Right Side - Metadata */}
            <div className="flex items-center gap-3">
                {/* Label */}
                {task.label && (
                    <div className="relative group/label">
                        <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white cursor-pointer">
                            <LabelSVGComponent className="w-4 h-4" color={task.label.color} />
                            <span className="text-sm text-gray-700">{task.label.name}</span>
                        </div>
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/label:opacity-100 transition-opacity whitespace-nowrap z-50">
                            {task.label.name}
                        </div>
                    </div>
                )}

                {/* Project */}
                <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                    {ProjectIcon && <ProjectIcon className="w-4 h-4 text-gray-700" />}
                    <span className="text-sm text-gray-700">
                        {task.project?.name}
                    </span>
                </div>

                {/* From Date */}
                <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                    <DateSVGComponent className="w-4 h-4" />
                    <span className="text-sm text-gray-700">
                        {formatDate(task.startDate)}
                    </span>
                </div>

                {/* To Date */}
                <div className="flex items-center gap-2 py-1 px-3 rounded-full border border-gray-200 bg-white">
                    <DateSVGComponent className="w-4 h-4" />
                    <span className="text-sm text-gray-700">
                        {formatDate(task.endDate)}
                    </span>
                </div>

                {/* Member */}
                <div className="flex -space-x-2">
                    {task.assignees?.map((assignee) => (
                        <div key={assignee.id} className="relative group/member">
                            {assignee.avatarUrl ? (
                                <Image
                                    src={assignee.avatarUrl}
                                    alt={assignee.displayName}
                                    width={32}
                                    height={32}
                                    className="rounded-full border-2 border-white"
                                />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold border-2 border-white">
                                    {assignee.displayName.split(" ").map(n => n[0]).join("")}
                                </div>
                            )}
                            <div className="absolute left-0 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/member:opacity-100 transition-opacity whitespace-nowrap z-50">
                                {assignee.displayName}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Actions Menu */}
                <div className="relative ml-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsDropdownOpen(!isDropdownOpen);
                        }}
                        className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                    >
                        <BsThreeDotsVertical className="w-4 h-4 text-gray-600" />
                    </button>

                    {/* Dropdown Menu */}
                    {isDropdownOpen && (
                        <>
                            <div 
                                className="fixed inset-0 z-10" 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsDropdownOpen(false);
                                }}
                            />
                            <div className="absolute right-0 top-8 z-20 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
                                <button
                                    onClick={handleDeleteClick}
                                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                >
                                    <AiOutlineDelete className="w-4 h-4" />
                                    <span>Delete Task</span>
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TasksTable;
