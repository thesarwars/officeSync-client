/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo, useState, useCallback, useEffect } from "react";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";
import { useGetMyProjectsQuery } from "@/lib/api/myApi";
import { useProjectData } from "./ProjectDataContext";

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
  const { projectsByStatus, setProjects } = useProjectData();
  const [page, setPage] = useState(1);
  const [prevFilters, setPrevFilters] = useState<Record<string, any>>({});

  // Normalize statusId for context key vs API parameter
  const contextKey = `${rawStatusId || "all"}-${isMyView ? "my" : "all"}`;
  const apiStatusId = rawStatusId === "all" ? undefined : rawStatusId;

  // Reset when filters change (render phase)
  if (
    prevFilters.apiStatusId !== apiStatusId ||
    prevFilters.limit !== limit ||
    prevFilters.sortBy !== sortBy ||
    prevFilters.sortOrder !== sortOrder ||
    prevFilters.priority !== priority
  ) {
    setPrevFilters({ apiStatusId, limit, sortBy, sortOrder, priority });
    setPage(1);
  }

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

  // Sync with context
  useEffect(() => {
    if (data) {
      const newItems = Array.isArray(data) ? data : (data.data || []);
      const pagination = data.pagination || data.meta || {};
      
      const totalItems = pagination.totalItems || pagination.total || pagination.count || 0;
      const itemsPerPage = pagination.limit || pagination.itemsPerPage || limit;
      const apiTotalPages = pagination.totalPages || pagination.pages || 0;
      
      const calculatedTotalPages = apiTotalPages || (totalItems > 0 ? Math.ceil(totalItems / itemsPerPage) : 0);
      const currentPage = pagination.currentPage || pagination.page || page;

      let hasMoreVal = false;
      if (calculatedTotalPages > 0) {
        hasMoreVal = currentPage < calculatedTotalPages;
      } else {
        hasMoreVal = newItems.length >= limit;
      }

      setProjects(
        contextKey,
        newItems,
        {
          hasMore: hasMoreVal,
          totalItems,
          page: currentPage
        },
        page > 1 // append if page > 1
      );
    }
  }, [data, contextKey, setProjects, page, limit]);

  const fetchNextPage = useCallback(() => {
    if (!isFetching && !isLoading) {
      // Check if we already have more data in context for THIS status
      const current = projectsByStatus[contextKey];
      if (current?.hasMore) {
        setPage(prev => prev + 1);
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
    isFetchingNextPage: isFetching && page > 1
  };
};
