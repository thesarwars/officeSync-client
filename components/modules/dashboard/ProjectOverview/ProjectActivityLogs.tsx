import { useParams } from "next/navigation";
import React, { useState } from "react";
import { useGetProjectActivitiesQuery } from "../../../../lib/api/projectsApi";
import ActivityLogsSection from "../commonComponent/ActivityLogs/ActivityLogsSection";

const ProjectActivityLogs = () => {
    const { id } = useParams();
    const [page, setPage] = useState(1);

    const { data, isLoading, isError, isFetching } = useGetProjectActivitiesQuery({
        id: id as string,
        page,
        limit: 15,
    });

    const handleLoadMore = () => {
        if (data?.meta?.hasNext && !isFetching) {
            setPage((prev) => prev + 1);
        }
    };

    return (
        <ActivityLogsSection
            activities={data?.data || []}
            isLoading={isLoading && page === 1}
            isError={isError}
            hasNext={data?.meta?.hasNext || false}
            onLoadMore={handleLoadMore}
            isLoadingMore={isFetching && page > 1}
        />
    );
};

export default ProjectActivityLogs;
