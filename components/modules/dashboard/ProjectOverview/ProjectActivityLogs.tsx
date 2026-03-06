/* eslint-disable @typescript-eslint/no-explicit-any */
import { useParams } from "next/navigation";
import React, { useState, useMemo } from "react";
import { ActivityLog } from "../../../../types/ActivityLogs";
import { useGetProjectActivitiesQuery } from "../../../../lib/api/projectsApi";
import ActivityLogsSection from "../commonComponent/ActivityLogs/ActivityLogsSection";
import { useRefreshSignalExternal } from "../allTasks/TaskDataContext";

const ProjectActivityLogs = () => {
    const { id } = useParams();
    const projectId = id as string;
    const [page, setPage] = useState(1);
    const [accumulatedActivities, setAccumulatedActivities] = useState<ActivityLog[]>([]);
    const [lastSyncKey, setLastSyncKey] = useState<string | null>(null);
    const [lastProjectId, setLastProjectId] = useState(projectId);
    const lastSignalRef = React.useRef(0);
    
    const limit = 10;

    const { data, isLoading, isError, isFetching, refetch } = useGetProjectActivitiesQuery({
        id: projectId,
        page,
        limit,
    });

    // Reset when projectId changes
    if (projectId !== lastProjectId) {
        setLastProjectId(projectId);
        setPage(1);
        setAccumulatedActivities([]);
        setLastSyncKey(null);
    }

    // Identify changes via Sync Key (top IDs + total count)
    const currentSyncKey = useMemo(() => {
        if (!data?.data) return null;
        const firstFive = data.data.slice(0, 5).map((a: any) => a.id).join(",");
        return `${firstFive}|${data?.meta?.total || 0}`;
    }, [data?.data, data?.meta?.total]);

    // Hybrid Sync Logic: Prepend new items from Page 1, Append for others
    if (data && currentSyncKey !== lastSyncKey) {
        setLastSyncKey(currentSyncKey);
        
        setAccumulatedActivities((prev) => {
            const incoming = data.data as ActivityLog[];
            if (page === 1) {
                // If we're on page 1, "wedge" new items at the top
                const existingIds = new Set(prev.map(a => a.id));
                const uniqueIncoming = incoming.filter(a => !existingIds.has(a.id));
                
                if (uniqueIncoming.length === 0 && prev.length > 0) return prev;
                return [...uniqueIncoming, ...prev];
            }

            // Standard append for pagination
            const existingIds = new Set(prev.map(a => a.id));
            const uniqueIncoming = incoming.filter(a => !existingIds.has(a.id));
            return [...prev, ...uniqueIncoming];
        });
    }

    const handleLoadMore = () => {
        const totalFromServer = data?.meta?.total || 0;
        if (totalFromServer > accumulatedActivities.length && !isFetching) {
            setPage((prev) => prev + 1);
        }
    };

    const handleRefresh = React.useCallback(() => {
        // Just trigger a refetch of Page 1. The sync logic will handle merging.
        setPage(1);
        setLastSyncKey(null); // Force sync check to see new items from potentially stale cache
        refetch();
    }, [refetch]);

    // Listen for global refresh signals (Pub/Sub replacements)
    const refreshSignal = useRefreshSignalExternal();
    React.useEffect(() => {
        if (refreshSignal > lastSignalRef.current) {
            lastSignalRef.current = refreshSignal;
            handleRefresh();
        }
    }, [refreshSignal, handleRefresh]);

    return (
        <ActivityLogsSection
            activities={accumulatedActivities}
            isLoading={isLoading && accumulatedActivities.length === 0}
            isError={isError}
            hasNext={data?.meta?.total ? data.meta.total > accumulatedActivities.length : false}
            onLoadMore={handleLoadMore}
            isLoadingMore={isFetching && page > 1}
        />
    );
};

export default ProjectActivityLogs;
