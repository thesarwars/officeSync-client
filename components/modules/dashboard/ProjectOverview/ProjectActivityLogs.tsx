/* eslint-disable @typescript-eslint/no-explicit-any */
import { useParams } from "next/navigation";
import React, {  useState } from "react";
import { ActivityLog } from "../../../../types/ActivityLogs";
import { useGetProjectActivitiesQuery } from "../../../../lib/api/projectsApi";
import ActivityLogsSection from "../commonComponent/ActivityLogs/ActivityLogsSection";

const ProjectActivityLogs = () => {
    const { id } = useParams();
    const [page, setPage] = useState(1);
    const [accumulatedActivities, setAccumulatedActivities] = useState<ActivityLog[]>([]);
    const [prevData, setPrevData] = useState<any>(null);

    const { data, isLoading, isError, isFetching } = useGetProjectActivitiesQuery({
        id: id as string,
        page,
        limit: 20,
    });

    // Reset and accumulation logic
    // useEffect(() => {
    //     queueMicrotask(() => {
    //         setAccumulatedActivities([]);
    //         setPage(1);
    //     });
    // }, [id]);

    // useEffect(() => {
    //     if (data?.data) {
    //         queueMicrotask(() => {
    //             setAccumulatedActivities((prev) => {
    //                 if (page === 1) return data?.data;
    //                 const existingIds = new Set(prev.map((a) => a.id));
    //                 const newItems = data?.data?.filter((a: ActivityLog) => !existingIds.has(a.id));
    //                 return [...prev, ...newItems];
    //             });
    //         });
    //     }
    // }, [data, page]);

     if (data && data !== prevData) {
        setPrevData(data); 

        setAccumulatedActivities((prev) => {
            if (page === 1) return data.data;

            const existingIds = new Set(prev.map((a) => a.id));
            const newItems = data.data.filter((a: ActivityLog) => !existingIds.has(a.id));
            return [...prev, ...newItems];
        });
    }

    const handleLoadMore = () => {
        if (data?.meta?.hasNext && !isFetching) {
            setPage((prev) => prev + 1);
        }
    };

    return (
        <ActivityLogsSection
            activities={accumulatedActivities}
            isLoading={isLoading && page === 1}
            isError={isError}
            hasNext={data?.meta?.hasNext || false}
            onLoadMore={handleLoadMore}
            isLoadingMore={isFetching && page > 1}
        />
    );
};

export default ProjectActivityLogs;
