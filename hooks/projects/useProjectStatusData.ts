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
  deletedOnly?: boolean;
}

export const useProjectStatusData = ({
  statusId: rawStatusId,
  limit = 20,
  skip = false,
  sortBy,
  sortOrder,
  priority,
  isMyView = false,
  deletedOnly = false,
}: UseProjectStatusDataProps) => {
  // Normalize statusId for context key vs API parameter
  const contextKey = `${rawStatusId || "all"}-${isMyView ? "my" : "all"}`;
  const apiStatusId = rawStatusId === "all" ? undefined : rawStatusId;

  // ─── Granular subscription ─────────────────────────────────────────────────
  // useProjectSlice re-renders ONLY when this column's slice changes.
  // Previously, useProjectDataStore() subscribed to ALL columns.
  const slice = useProjectSlice(contextKey);
  const { setProjects, clearProjects } = useProjectActions();

  // 1. Refresh signal and filter key
  const filterKey = `${apiStatusId ?? ""}|${limit}|${sortBy ?? ""}|${sortOrder ?? ""}|${priority ?? ""}|${isMyView}|${deletedOnly}|${useProjectRefreshSignal()}`;

  const [pagination, setPagination] = useState({ filterKey, page: 1 });

  // 1. React 19 Recommended Pattern: Adjust state during render if it's based on props.
  // This triggers an immediate re-render with the new state before anything is painted.
  const propsFilterChanged = pagination.filterKey !== filterKey;
  if (propsFilterChanged) {
    setPagination({ filterKey, page: 1 });
  }

  // 2. Sync external store: Clear data if the store's key doesn't match our current pagination key.
  // This must happen in useEffect to avoid updating other components during render.
  useEffect(() => {
    if (slice.filterKey !== pagination.filterKey) {
      clearProjects(contextKey, pagination.filterKey);
    }
  }, [pagination.filterKey, slice.filterKey, contextKey, clearProjects]);

  const page = pagination.page;

  // 3. Status Check: Is the data in the store actually for our current filters?
  // We must also check propsFilterChanged to ensure we don't show old data for even one frame.
  const isCorrectDataInStore = !propsFilterChanged && slice.filterKey === pagination.filterKey;
  
  const projects = isCorrectDataInStore ? (slice?.data || []) : [];

  // Fetch based on view mode
  const allProjectsQuery = useGetAllProjectsQuery(
    {
      statusId: apiStatusId,
      limit,
      sortBy,
      sortOrder,
      priority: priority !== "All" ? priority?.toLowerCase() : undefined,
      page,
      deletedOnly,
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
      deletedOnly,
    },
    {
      skip: skip || !isMyView,
    }
  );

  const { data, isFetching, isLoading, error } = isMyView ? myProjectsQuery : allProjectsQuery;

  // Sync API response into the external store
  useEffect(() => {
    if (data && !isFetching && !isLoading) {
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
          filterKey: pagination.filterKey, // Ensure the store knows which filters this data belongs to
        },
        page > 1 // append mode for subsequent pages
      );
    }
  }, [data, isFetching, isLoading, contextKey, setProjects, page, limit, pagination.filterKey]);
  
  const fetchNextPage = useCallback(() => {
    if (!isFetching && !isLoading && !propsFilterChanged) {
      if (slice?.hasMore) {
        setPagination(prev => ({ ...prev, page: prev.page + 1 }));
      }
    }
  }, [isFetching, isLoading, slice, propsFilterChanged]);

  const totalItems = useMemo(() => slice?.totalItems || 0, [slice]);
  const hasMore = useMemo(() => slice?.hasMore ?? true, [slice]);

  return {
    projects,
    hasMore,
    isFetching: isFetching || propsFilterChanged || !isCorrectDataInStore,
    isLoading: isLoading || propsFilterChanged || !isCorrectDataInStore,
    error,
    totalItems,
    fetchNextPage,
    isFetchingNextPage: (isFetching || propsFilterChanged || !isCorrectDataInStore) && page > 1,
  };
};
