import { useParams } from "next/navigation";
import React, { useMemo, useState } from "react";
import { ActivityLog } from "../../../../types/ActivityLogs";
import { useGetProjectActivitiesLogsQuery } from "../../../../lib/api/projectsApi";
import ActivityLogsSection from "../commonComponent/ActivityLogs/ActivityLogsSection";
import { useProjectRefreshSignal } from "../allProjects/ProjectDataContext";

const ProjectActivityLogs = () => {
    const { id } = useParams();
    const projectId = id as string;
    const refreshSignal = useProjectRefreshSignal();

    // The key pattern: When projectId or refreshSignal changes, 
    // the internal content component is unmounted and remounted with a fresh state.
    return (
        <ProjectActivityLogsContent 
            key={`${projectId}-${refreshSignal}`} 
            projectId={projectId} 
        />
    );
};

interface ContentProps {
    projectId: string;
}

const ProjectActivityLogsContent = ({ projectId }: ContentProps) => {
    const [page, setPage] = useState(1);
    const limit = 30;

    const { data, isLoading, isError, isFetching } = useGetProjectActivitiesLogsQuery({
        id: projectId,
        page,
        limit,
    }, {
        refetchOnMountOrArgChange: true,
    });

    const activities = useMemo(() => (data?.data || []) as ActivityLog[], [data]);
    const totalCount = data?.meta?.total || 0;
    const hasNext = totalCount > activities.length;


    const handleLoadMore = () => {
        if (hasNext && !isFetching) {
            setPage((prev) => prev + 1);
        }
    };

    return (
        <ActivityLogsSection
            activities={activities}
            isLoading={(isLoading && page === 1)}
            isError={isError}
            hasNext={hasNext}
            onLoadMore={handleLoadMore}
            isLoadingMore={isFetching && page > 1}
        />
    );
};

export default ProjectActivityLogs;
