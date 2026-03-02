import { useMemo, useState, useCallback, useEffect } from "react";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";
import { useGetMyProjectsQuery } from "@/lib/api/myApi";
import { useProjectDataStore, useProjectActions } from "../../components/modules/dashboard/allProjects/ProjectDataContext";

interface UseProjectStatusDataProps {
  statusId?: string;
  limit?: number;
  skip?: boolean;
  sortBy?: string;
  sortOrder?: string;
  priority?: string;
  isMyView?: boolean;
}

export const useProjectStatusData = ({
  statusId: rawStatusId,
  limit = 12,
  skip = false,
  sortBy,
  sortOrder,
  priority,
  isMyView = false,
}: UseProjectStatusDataProps) => {
  // Granular hooks: reads from data context, writes via stable action callbacks
  const { projectsByStatus, refreshSignal } = useProjectDataStore();
  const { setProjects } = useProjectActions();

  // Normalize statusId for context key vs API parameter
  const contextKey = `${rawStatusId || "all"}-${isMyView ? "my" : "all"}`;
  const apiStatusId = rawStatusId === "all" ? undefined : rawStatusId;


  const filterKey = `${apiStatusId ?? ""}-${limit}-${sortBy ?? ""}-${sortOrder ?? ""}-${priority ?? ""}-${refreshSignal}`;


  const [pagination, setPagination] = useState({ filterKey, page: 1 });

  if (pagination.filterKey !== filterKey) {
    // Filters changed — reset to page 1 atomically in a single state update
    setPagination({ filterKey, page: 1 });
  }

  const page = pagination.page;

  // Fetch based on view mode
  const allProjectsQuery = useGetAllProjectsQuery(
    {
      statusId: apiStatusId,
      limit,
      sortBy,
      sortOrder,
      priority: priority !== "All" ? priority?.toLowerCase() : undefined,
      page,
    },
    {
      skip: skip || isMyView,
    }
  );

  const myProjectsQuery = useGetMyProjectsQuery(
    {
      statusId: apiStatusId,
      limit,
      sortBy,
      sortOrder,
      priority: priority !== "All" ? priority?.toLowerCase() : undefined,
      page,
    },
    {
      skip: skip || !isMyView,
    }
  );

  const { data, isFetching, isLoading, error } = isMyView ? myProjectsQuery : allProjectsQuery;

  // Sync API response into the shared data context
  useEffect(() => {
    if (data) {
      const newItems = Array.isArray(data) ? data : (data?.data || []);

      // Infer hasMore from whether a full page was returned (API omits pagination metadata)
      const hasMoreVal = newItems?.length >= limit;

      setProjects(
        contextKey,
        newItems,
        {
          hasMore: hasMoreVal,
          totalItems: 0,
          page,
        },
        page > 1 // append mode for subsequent pages
      );
    }
  }, [data, contextKey, setProjects, page, limit]);

  const fetchNextPage = useCallback(() => {
    if (!isFetching && !isLoading) {
      const current = projectsByStatus[contextKey];
      if (current?.hasMore) {
        setPagination(prev => ({ ...prev, page: prev.page + 1 }));
      }
    }
  }, [isFetching, isLoading, projectsByStatus, contextKey]);

  const projects = useMemo(() => {
    return projectsByStatus[contextKey]?.data || [];
  }, [projectsByStatus, contextKey]);

  const totalItems = useMemo(() => {
    return projectsByStatus[contextKey]?.totalItems || 0;
  }, [projectsByStatus, contextKey]);

  const hasMore = useMemo(() => {
    return projectsByStatus[contextKey]?.hasMore ?? true;
  }, [projectsByStatus, contextKey]);

  return {
    projects,
    hasMore,
    isFetching,
    isLoading,
    error,
    totalItems,
    fetchNextPage,
    isFetchingNextPage: isFetching && page > 1,
  };
};
