"use client";
import React, { useMemo } from "react";
import { FaCaretDown } from "react-icons/fa6";
import { AiFillCaretRight } from "react-icons/ai";
import TaskRow from "./TaskRow";
import { TaskStatus } from "@/types/tasks/Tasks";
import { useTaskStatusData } from "../../allTasks/useTaskStatusData";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

interface TaskStatusGroupProps {
    status: TaskStatus;
    projectId?: string;
    sortBy?: string;
    sortOrder?: string;
    prioritySort?: string;
    isExpanded: boolean;
    onToggleStatus: (id: string) => void;
    formatDate: (dateString?: string) => string | null;
    getStatusDotColor: (color: string) => { backgroundColor: string };
    getStatusBgColor: (color: string) => { backgroundColor: string };
    onDeleteTask: (id: string, name: string) => void;
    hideActions?: boolean;
    isMyView?: boolean;
}

const TaskStatusGroup: React.FC<TaskStatusGroupProps> = ({
    status,
    projectId,
    sortBy,
    sortOrder,
    prioritySort,
    isExpanded,
    onToggleStatus,
    formatDate,
    getStatusDotColor,
    getStatusBgColor,
    onDeleteTask,
    hideActions,
    isMyView,
}) => {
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
        limit: 12,
        sortBy,
        sortOrder,
        skip: !isExpanded,
        isMyView,
    });

    const { observerRef } = useInfiniteScroll({
        onLoadMore: fetchNextPage,
        hasMore,
        isLoading: isFetching || isLoading,
    });

    // Local Sorting Fallback for Priority
    const tasks = useMemo(() => {
        const items = [...rawTasks];
        if (prioritySort) {
            const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
            items.sort((a, b) => {
                const pA = a.priority?.toLowerCase() || "";
                const pB = b.priority?.toLowerCase() || "";
                if (prioritySort === "High") return (priorityOrder[pB] || 0) - (priorityOrder[pA] || 0);
                if (prioritySort === "Low") return (priorityOrder[pA] || 0) - (priorityOrder[pB] || 0);
                if (prioritySort === "Medium") {
                    const mediumSizedOrder: Record<string, number> = { medium: 3, high: 2, low: 1 };
                    return (mediumSizedOrder[pB] || 0) - (mediumSizedOrder[pA] || 0);
                }
                return 0;
            });
        }
        return items;
    }, [rawTasks, prioritySort]);

    return (
        <div key={status.id}>
            {/* Status Header Row */}
            <div
                className="h-9 flex items-center px-4 cursor-pointer hover:opacity-80 transition-opacity"
                style={getStatusBgColor(status.color)}
                onClick={() => onToggleStatus(status.id)}
            >
                <div className="flex items-center gap-2">
                    {isExpanded ? (
                        <FaCaretDown className="w-4 h-4 text-gray-600" />
                    ) : (
                        <AiFillCaretRight className="w-4 h-4 text-gray-600" />
                    )}
                    <span
                        className="w-3 h-3 rounded-full"
                        style={getStatusDotColor(status.color)}
                    ></span>
                    <span className="text-sm font-medium text-gray-900">
                        {status.name} {tasks.length}
                    </span>
                </div>
            </div>

            {/* Task Rows */}
            {isExpanded && (
                <>
                    {tasks.map((task) => (
                        <TaskRow
                            key={task?.id}
                            task={task}
                            color={status.color}
                            formatDate={formatDate}
                            getStatusDotColor={getStatusDotColor}
                            onDelete={onDeleteTask}
                            hideActions={hideActions}
                        />
                    ))}

                    {/* Infinite Scroll Sentinel & Indicators */}
                    <div className="bg-white">
                        {hasMore && <div key={tasks.length} ref={observerRef} className="h-1" />}
                        
                        {isFetchingNextPage && (
                            <div className="flex items-center justify-center py-3 bg-gray-50/30">
                                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-[11px] text-gray-500">Loading more tasks...</span>
                            </div>
                        )}

                        {!hasMore && tasks.length > 0 && (
                            <div className="flex items-center justify-center py-3 text-gray-400 text-[10px] italic border-t border-gray-50 bg-gray-50/10 hover:text-blue-600 transition-colors">
                                No more tasks in {status.name}
                            </div>
                        )}

                        {isLoading && tasks.length === 0 && (
                            <div className="flex items-center justify-center py-6">
                                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-xs text-gray-500">Loading tasks...</span>
                            </div>
                        )}

                        {!isLoading && tasks.length === 0 && (
                            <div className="flex items-center justify-center py-6 text-xs text-gray-400 italic">
                                No tasks found in this category
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default TaskStatusGroup;
