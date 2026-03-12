/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, memo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LuPlus } from "react-icons/lu";
import { FaCaretDown } from "react-icons/fa6";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useTaskStatusData } from "@/hooks/tasks/useTaskStatusData";
import { Task } from "@/types/tasks/Tasks";

interface ProjectTasksProps {
    projectId: string;
    projectName: string;
    projectIcon: string | null;
    onToggleTasks: (name: string, e: React.MouseEvent) => void;
    onCreateTask: (p: { id: string; name: string; icon: string | null }, e: React.MouseEvent) => void;
}

const ProjectTasks = memo(({
    projectId,
    projectName,
    projectIcon,
    onToggleTasks,
    onCreateTask,
}: ProjectTasksProps) => {
    // console.log("🎨 [Render] ProjectTasks");
    const router = useRouter();

    const {
        tasks,
        hasMore,
        isFetching,
        isLoading,
        fetchNextPage,
        isFetchingNextPage
    } = useTaskStatusData({
        statusId: "all",
        projectId,
        limit: 20,
        // Component only mounts when expanded, but we pass skip: false for clarity
        skip: false,
    });

    const { observerRef } = useInfiniteScroll({
        onLoadMore: fetchNextPage,
        hasMore,
        isLoading: isFetching || isLoading,
    });

    const handleTaskClick = useCallback((taskId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        router.push(`/task/${taskId}`);
    }, [router]);


    return (
        <div className="bg-gray-50/50">
            <button
                onClick={(e) => onToggleTasks(projectName, e)}
                className="w-full grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr_60px] gap-4 px-6 py-2 border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors text-left"
            >
                <div className="flex items-center gap-2 pl-8">
                    <FaCaretDown className="w-3 h-3 text-gray-500" />
                    <span className="text-sm font-medium text-gray-950">All Tasks</span>
                </div>
                <div /><div /><div /><div /><div /><div /><div />
                <div className="flex items-center justify-end">
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            onCreateTask({ id: projectId, name: projectName, icon: projectIcon }, e);
                        }}
                        className="p-1 hover:bg-gray-200 rounded transition-colors cursor-pointer"
                    >
                        <LuPlus className="w-4 h-4 text-gray-500" />
                    </div>
                </div>
            </button>

            {tasks?.map((task: Task) => (
                <div
                    key={task?.id}
                    onClick={(e) => handleTaskClick(task?.id, e)}
                    className="grid grid-cols-[2.5fr_1.2fr_1fr_0.8fr_0.8fr_1fr_1fr_1fr_60px] gap-4 px-6 py-2.5 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center cursor-pointer"
                >
                    <div className="flex items-center gap-2 pl-12">
                        <div
                            className={`w-2 h-2 rounded-full ${!task?.status?.color?.startsWith("#") ? (task?.status?.color || "") : ""}`}
                            style={task?.status?.color?.startsWith("#") ? { backgroundColor: task?.status?.color } : {}}
                        />
                        <span className="text-sm text-gray-700 truncate">{task?.name}</span>
                    </div>
                    <div /><div /><div /><div /><div /><div />
                    <div />
                    <div className="flex items-center justify-end -space-x-2">
                        {task?.assignees && task?.assignees?.length > 0 ? (
                            <>
                                {task?.assignees?.slice(0, 3).map((assignee: any) => (
                                    <div
                                        key={assignee?.id}
                                        className="w-5 h-5 rounded-full border-2 border-white overflow-hidden bg-gray-100 flex items-center justify-center"
                                    >
                                        {assignee?.avatarUrl ? (
                                            <Image
                                                src={assignee?.avatarUrl}
                                                alt={assignee?.displayName || "Assignee"}
                                                width={20}
                                                height={20}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <UserIconSVGComponent className="w-3 h-3 text-gray-400" />
                                        )}
                                    </div>
                                ))}
                                {task?.assignees?.length > 3 && (
                                    <div className="w-5 h-5 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[8px] font-medium text-gray-600">
                                        +{task?.assignees?.length - 3}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center">
                                <UserIconSVGComponent className="w-3 h-3 text-gray-400" />
                            </div>
                        )}
                    </div>
                </div>
            ))}

            {/* Infinite Scroll Sentinel */}
            {hasMore && <div key={tasks.length} ref={observerRef as any} className="h-1" />}

            {isFetchingNextPage && (
                <div className="flex items-center justify-center py-4 bg-white/50">
                    <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span className="ml-2 text-xs text-gray-500">Loading tasks...</span>
                </div>
            )}

            {!hasMore && tasks?.length > 0 && (
                <div className="flex items-center justify-center py-4 text-gray-400 text-xs italic bg-white/50 border-t border-gray-100">
                    No more tasks
                </div>
            )}

            {(isLoading || (isFetching && !isFetchingNextPage)) && tasks?.length === 0 && (
                <div className="flex items-center justify-center py-8 bg-white/50">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span className="ml-2 text-sm text-gray-500">Loading initial tasks...</span>
                </div>
            )}

            {!isLoading && !isFetching && tasks?.length === 0 && (
                <div className="flex items-center justify-center py-8 text-gray-500 text-sm bg-white/50 italic">
                    No tasks found for this project
                </div>
            )}
        </div>
    );
});

ProjectTasks.displayName = "ProjectTasks";

export default ProjectTasks;
