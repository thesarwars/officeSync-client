/* eslint-disable @typescript-eslint/no-explicit-any */
import { useParams } from "next/navigation";
import React, { useState } from "react";
import { ActivityLog } from "../../../../types/ActivityLogs";
import { useGetTaskActivitiesLogsQuery } from "../../../../lib/api/tasksApi";
import ActivityLogsSection from "../commonComponent/ActivityLogs/ActivityLogsSection";
import { useRefreshSignalExternal } from "../allTasks/TaskDataContext";

const TaskActivityLogs = () => {
    const { id } = useParams();
    const taskId = id as string;
    const refreshSignal = useRefreshSignalExternal();

    // The key pattern: When taskId or refreshSignal changes, 
    // the internal content component is unmounted and remounted with a fresh state.
    return (
        <TaskActivityLogsContent 
            key={`${taskId}-${refreshSignal}`} 
            taskId={taskId} 
        />
    );
};

interface ContentProps {
    taskId: string;
}

const TaskActivityLogsContent = ({ taskId }: ContentProps) => {
    const [page, setPage] = useState(1);
    const [accumulatedActivities, setAccumulatedActivities] = useState<ActivityLog[]>([]);
    const [lastProcessedData, setLastProcessedData] = useState<any>(null);
    const [isResetting, setIsResetting] = useState(true);
    const limit = 20;

    const { data, isLoading, isError, isFetching } = useGetTaskActivitiesLogsQuery({
        id: taskId,
        page,
        limit,
    }, {
        refetchOnMountOrArgChange: true,
    });

    // Synchronize activities with state during render
    if (data && data !== lastProcessedData) {
        setLastProcessedData(data);
        
        if (page === 1) {
            setIsResetting(false);
        }

        setAccumulatedActivities((prev) => {
            const incoming = (data.data || []) as ActivityLog[];
            
            // Map-based upsert: ensures real-time consistency without full resets.
            const activityMap = new Map(prev.map(a => [a.id, a]));
            incoming.forEach((a: ActivityLog) => activityMap.set(a.id, a));
            
            return Array.from(activityMap.values()).sort((a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        });
    }

    const handleLoadMore = () => {
        const totalFromServer = data?.meta?.total || 0;
        if (totalFromServer > accumulatedActivities.length && !isFetching) {
            setPage((prev) => prev + 1);
        }
    };

    return (
        <ActivityLogsSection
            activities={accumulatedActivities}
            isLoading={isResetting || (isLoading && accumulatedActivities.length === 0)}
            isError={isError}
            hasNext={data?.meta?.total ? data.meta.total > accumulatedActivities.length : false}
            onLoadMore={handleLoadMore}
            isLoadingMore={isFetching && page > 1}
        />
    );
};

export default TaskActivityLogs;


