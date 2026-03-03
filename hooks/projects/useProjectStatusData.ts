import { useMemo, useState, useCallback, useEffect } from "react";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";
import { useGetMyProjectsQuery } from "@/lib/api/myApi";
import { useProjectSlice, useProjectActions, useProjectRefreshSignal } from "../../components/modules/dashboard/allProjects/ProjectDataContext";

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
  // Normalize statusId for context key vs API parameter
  const contextKey = `${rawStatusId || "all"}-${isMyView ? "my" : "all"}`;
  const apiStatusId = rawStatusId === "all" ? undefined : rawStatusId;

  // ─── Granular subscription ─────────────────────────────────────────────────
  // useProjectSlice re-renders ONLY when this column's slice changes.
  // Previously, useProjectDataStore() subscribed to ALL columns.
  const slice = useProjectSlice(contextKey);
  const { setProjects } = useProjectActions();

  // Refresh signal is read from the external store directly
  const refreshSignal = useProjectRefreshSignal();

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

  // Sync API response into the external store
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
      if (slice?.hasMore) {
        setPagination(prev => ({ ...prev, page: prev.page + 1 }));
      }
    }
  }, [isFetching, isLoading, slice]);

  const projects = useMemo(() => slice?.data || [], [slice]);
  const totalItems = useMemo(() => slice?.totalItems || 0, [slice]);
  const hasMore = useMemo(() => slice?.hasMore ?? true, [slice]);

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
