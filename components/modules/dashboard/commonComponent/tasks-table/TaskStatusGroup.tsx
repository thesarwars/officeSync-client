"use client";
import React, { memo } from "react";
import { FaCaretDown } from "react-icons/fa6";
import { AiFillCaretRight } from "react-icons/ai";
import TaskRow from "./TaskRow";
import { TaskStatus } from "@/types/tasks/Tasks";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useTaskStatusData } from "@/hooks/tasks/useTaskStatusData";

interface TaskStatusGroupProps {
    status: TaskStatus;
    projectId?: string;
    parentTaskId?: string;
    sortBy?: string;
    sortOrder?: string;
    priorityFilter?: string;
    isExpanded: boolean;
    onToggleStatus: (id: string) => void;
    formatDate: (dateString?: string) => string | null;
    getStatusDotColor: (color: string) => { backgroundColor: string };
    getStatusBgColor: (color: string) => { backgroundColor: string };
    onDeleteTask: (id: string, name: string) => void;
    hideActions?: boolean;
    isMyView?: boolean;
    deletedOnly?: boolean;
    onRestoreTask: (id: string, name: string) => void;
}

const TaskStatusGroup = memo(({
    status,
    projectId,
    parentTaskId,
    sortBy,
    sortOrder,
    priorityFilter,
    isExpanded,
    onToggleStatus,
    formatDate,
    getStatusDotColor,
    getStatusBgColor,
    onDeleteTask,
    hideActions,
    isMyView,
    deletedOnly,
    onRestoreTask,
}: TaskStatusGroupProps) => {
    //console.log("🎨 [Render] TaskStatusGroup")
    const { 
        tasks: rawTasks, 
        hasMore, 
        isFetching, 
        isLoading, 
        fetchNextPage, 
        isFetchingNextPage 
    } = useTaskStatusData({
        statusId: status?.id,
        projectId,
        parentTaskId,
        limit: 12,
        sortBy,
        sortOrder,
        priority: priorityFilter,
        skip: !isExpanded,
        isMyView,
        deletedOnly,
    });

    const { observerRef } = useInfiniteScroll({
        onLoadMore: fetchNextPage,
        hasMore,
        isLoading: isFetching || isLoading,
    });

    const tasks = rawTasks;

    return (
        <div key={status?.id}>
            {/* Status Header Row */}
            <div
                className="h-9 flex items-center px-4 cursor-pointer hover:opacity-80 transition-opacity"
                style={getStatusBgColor(status?.color)}
                onClick={() => onToggleStatus(status?.id)}
            >
                <div className="flex items-center gap-2">
                    {isExpanded ? (
                        <FaCaretDown className="w-4 h-4 text-gray-600" />
                    ) : (
                        <AiFillCaretRight className="w-4 h-4 text-gray-600" />
                    )}
                    <span
                        className="w-3 h-3 rounded-full"
                        style={getStatusDotColor(status?.color)}
                    ></span>
                    <span className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        {status?.name}
                        <span 
                            className="text-[10px] text-gray-500 bg-gray-100 rounded-full w-4 h-4 flex items-center justify-center border border-gray-200"
                            style={{ 
                                backgroundColor: `${status?.color}20`, 
                                borderColor: `${status?.color}40`, 
                                color: status?.color 
                            }}
                        >
                            {tasks?.length || 0}
                        </span>
                    </span>
                </div>
            </div>

            {/* Task Rows */}
            {isExpanded && (
                <>
                    {tasks?.map((task) => (
                        <TaskRow
                            key={task?.id}
                            task={task}
                            color={status?.color}
                            formatDate={formatDate}
                            getStatusDotColor={getStatusDotColor}
                            onDelete={onDeleteTask}
                            hideActions={hideActions}
                            deletedOnly={deletedOnly}
                            onRestore={onRestoreTask}
                        />
                    ))}

                    {/* Infinite Scroll Sentinel & Indicators */}
                    <div className="bg-white">
                        {hasMore && <div key={tasks?.length} ref={observerRef} className="h-1" />}
                        
                        {isFetchingNextPage && (
                            <div className="flex items-center justify-center py-3 bg-gray-50/30">
                                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-[11px] text-gray-500">Loading more tasks...</span>
                            </div>
                        )}

                        {!hasMore && tasks?.length > 0 && (
                            <div className="flex items-center justify-center py-3 text-gray-400 text-[10px] italic border-t border-gray-50 bg-gray-50/10 hover:text-blue-600 transition-colors">
                                No more tasks in {status?.name}
                            </div>
                        )}

                        {(isLoading || isFetching) && tasks?.length === 0 && (
                            <div className="flex items-center justify-center py-6">
                                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-xs text-gray-500">Loading tasks...</span>
                            </div>
                        )}

                        {!isLoading && !isFetching && tasks?.length === 0 && (
                            <div className="flex items-center justify-center py-6 text-xs text-gray-400 italic">
                                No tasks found in this category
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
});

TaskStatusGroup.displayName = "TaskStatusGroup";

export default TaskStatusGroup;
