/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useCallback, memo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LuPlus } from "react-icons/lu";
import { FaCaretDown } from "react-icons/fa6";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

interface ProjectTasksProps {
    projectId: string;
    projectName: string;
    projectIcon: string | null;
    isExpanded: boolean;
    onToggleTasks: (name: string, e: React.MouseEvent) => void;
    onCreateTask: (p: { id: string; name: string; icon: string | null }, e: React.MouseEvent) => void;
}

const ProjectTasks = memo(({
    projectId,
    projectName,
    projectIcon,
    isExpanded,
    onToggleTasks,
    onCreateTask,
}: ProjectTasksProps) => {
    console.log("🎨 [Render] ProjectTasks");
    const router = useRouter();
    const limit = 12;
    const [page, setPage] = useState(1);
    const [accumulatedTasks, setAccumulatedTasks] = useState<any[]>([]);
    const [hasMore, setHasMore] = useState(true);
    const [lastResponse, setLastResponse] = useState<any>(null);
    const [prevProjectId, setPrevProjectId] = useState(projectId);

    // Reset when project changes (render phase)
    if (prevProjectId !== projectId) {
        setPrevProjectId(projectId);
        setPage(1);
        setAccumulatedTasks([]);
        setHasMore(true);
        setLastResponse(null);
    }

    const { 
        data: tasksResponse, 
        isFetching, 
        isLoading, 
    } = useGetAllTasksQuery(
        { projectId, limit, page },
        { skip: !isExpanded }
    );

    // Accumulate Tasks during render
    if (tasksResponse && tasksResponse !== lastResponse) {
        setLastResponse(tasksResponse);
        const newItems = Array.isArray(tasksResponse) ? tasksResponse : (tasksResponse.data || []);
        
        // Simple pagination: if we got exactly 'limit' items, there might be more
        setHasMore(newItems.length === limit);
        
        if (page === 1) {
            setAccumulatedTasks(newItems);
        } else {
            setAccumulatedTasks(prev => {
                const existingIds = new Set(prev.map(t => t.id));
                const filteredNew = newItems.filter((t: any) => !existingIds.has(t.id));
                return [...prev, ...filteredNew];
            });
        }
    }

    const handleLoadMore = useCallback(() => {
        if (!isFetching && !isLoading && hasMore) {
            setPage(prev => prev + 1);
        }
    }, [isFetching, isLoading, hasMore]);

    const { observerRef } = useInfiniteScroll({
        onLoadMore: handleLoadMore,
        hasMore,
        isLoading: !!(isFetching || isLoading),
    });

    const isFetchingNextPage = isFetching && page > 1;

    const handleTaskClick = useCallback((taskId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        router.push(`/task/${taskId}`);
    }, [router]);

    if (!isExpanded) return null;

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
                <div />
                <div />
                <div />
                <div />
                <div />
                <div />
                <div />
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

            {accumulatedTasks?.map((task: Record<string, any>) => (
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
                    <div />
                    <div />
                    <div />
                    <div />
                    <div />
                    <div />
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
            {hasMore && <div key={accumulatedTasks.length} ref={observerRef as any} className="h-1" />}

            {/* Loading Indicator */}
            {isFetchingNextPage && (
                <div className="flex items-center justify-center py-4 bg-white/50">
                    <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span className="ml-2 text-xs text-gray-500">
                         Loading tasks...
                    </span>
                </div>
            )}

            {/* End of List Message */}
            {!hasMore && accumulatedTasks?.length > 0 && (
                <div className="flex items-center justify-center py-4 text-gray-400 text-xs italic bg-white/50 border-t border-gray-100">
                    No more tasks
                </div>
            )}
            
            {/* Initial Loading Indicator */}
            {(isLoading || (isFetching && page === 1)) && accumulatedTasks?.length === 0 && (
                <div className="flex items-center justify-center py-8 bg-white/50">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span className="ml-2 text-sm text-gray-500">Loading initial tasks...</span>
                </div>
            )}

            {!isLoading && !isFetching && accumulatedTasks?.length === 0 && (
                <div className="flex items-center justify-center py-8 text-gray-500 text-sm bg-white/50 italic">
                    No tasks found for this project
                </div>
            )}
        </div>
    );
});

ProjectTasks.displayName = "ProjectTasks";

export default ProjectTasks;
