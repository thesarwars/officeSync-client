/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState, useCallback } from "react";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import { useGetMyTasksQuery } from "@/lib/api/myApi";
import { useTaskData } from "./TaskDataContext";

interface UseTaskStatusDataProps {
  statusId?: string;
  projectId?: string;
  page?: number;
  limit?: number;
  skip?: boolean;
  sortBy?: string;
  sortOrder?: string;
  priority?: string;
  search?: string;
  isMyView?: boolean;
}

export const useTaskStatusData = ({
  statusId: rawStatusId,
  projectId,
  limit = 20,
  skip = false,
  sortBy,
  sortOrder,
  priority,
  search,
  isMyView = false,
}: UseTaskStatusDataProps) => {
  const { tasksByStatus, setTasks, syncGlobalTasks } = useTaskData();
  const [page, setPage] = useState(1);
  const [prevFilters, setPrevFilters] = useState<Record<string, any>>({});

  // Normalize statusId for context key vs API parameter
  const contextKey = `${rawStatusId || "all"}-${isMyView ? "my" : "all"}${projectId ? `-${projectId}` : ""}`;
  const apiStatusId = rawStatusId === "all" ? undefined : rawStatusId;

  // Reset when filters change
  if (
    prevFilters.apiStatusId !== apiStatusId ||
    prevFilters.projectId !== projectId ||
    prevFilters.limit !== limit ||
    prevFilters.sortBy !== sortBy ||
    prevFilters.sortOrder !== sortOrder ||
    prevFilters.priority !== priority ||
    prevFilters.search !== search
  ) {
    setPrevFilters({ apiStatusId, projectId, limit, sortBy, sortOrder, priority, search });
    setPage(1);
  }

  const allTasksQuery = useGetAllTasksQuery(
    {
      statusId: apiStatusId,
      projectId,
      limit,
      sortBy,
      sortOrder,
      priority: priority !== "All" ? priority?.toLowerCase() : undefined,
      search,
      page,
    },
    { skip: skip || isMyView }
  );

  const myTasksQuery = useGetMyTasksQuery(
    {
      statusId: apiStatusId,
      projectId,
      limit,
      sortBy,
      sortOrder,
      priority: priority !== "All" ? priority?.toLowerCase() : undefined,
      search,
      page,
    },
    { skip: skip || !isMyView }
  );

  const { data, isFetching, isLoading, error } = isMyView ? myTasksQuery : allTasksQuery;

  // Sync with context
  useEffect(() => {
    if (data) {
      const pagination = data?.pagination || data?.meta || {};
      const newItems = Array.isArray(data) ? data : (data?.data || []);
      
      const totalItems = pagination?.totalItems || pagination?.total || pagination?.count || 0;
      const itemsPerPage = pagination?.limit || pagination?.itemsPerPage || limit;
      const apiTotalPages = pagination?.totalPages || pagination?.pages || 0;
      const calculatedTotalPages = apiTotalPages || (totalItems > 0 ? Math.ceil(totalItems / itemsPerPage) : 0);
      const currentPage = pagination.currentPage || pagination.page || page;

      let hasMoreVal = false;
      if (calculatedTotalPages > 0) {
        hasMoreVal = currentPage < calculatedTotalPages;
      } else {
        hasMoreVal = newItems.length >= limit;
      }

      setTasks(
        contextKey,
        newItems,
        {
          hasMore: hasMoreVal,
          totalItems,
          page: currentPage,
        },
        page > 1 // append if page > 1, REPLACE if page === 1
      );

      if (contextKey === "all" && newItems.length > 0) {
        syncGlobalTasks(newItems);
      }
    }
  }, [data, contextKey, setTasks, syncGlobalTasks, page, limit]);

  const tasks = useMemo(() => {
    return tasksByStatus[contextKey]?.data || [];
  }, [tasksByStatus, contextKey]);

  const totalItems = useMemo(() => {
    return tasksByStatus[contextKey]?.totalItems || 0;
  }, [tasksByStatus, contextKey]);

  const hasMore = useMemo(() => {
    return tasksByStatus[contextKey]?.hasMore ?? true;
  }, [tasksByStatus, contextKey]);

  const fetchNextPage = useCallback(() => {
    if (!isFetching && !isLoading && hasMore) {
      setPage(prev => prev + 1);
    }
  }, [isFetching, isLoading, hasMore]);

  return {
    tasks,
    hasMore,
    isFetching,
    isLoading,
    error,
    totalItems,
    fetchNextPage,
    isFetchingNextPage: isFetching && page > 1
  };
};
