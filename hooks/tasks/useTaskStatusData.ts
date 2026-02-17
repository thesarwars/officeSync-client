/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState, useCallback } from "react";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import { useGetMyTasksQuery } from "@/lib/api/myApi";
import { useTaskData } from "@/components/modules/dashboard/allTasks/TaskDataContext";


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
  const { tasksByStatus, setTasks, syncGlobalTasks, refreshSignal } = useTaskData();
  const [page, setPage] = useState(1);
  const [prevFilters, setPrevFilters] = useState<Record<string, any>>({});
  const [lastRefreshSignal, setLastRefreshSignal] = useState(refreshSignal);

  // Normalize statusId for context key vs API parameter
  const contextKey = `${rawStatusId || "all"}-${isMyView ? "my" : "all"}${projectId ? `-${projectId}` : ""}`;
  const apiStatusId = rawStatusId === "all" ? undefined : rawStatusId;

  // Reset when filters change (render phase)
  if (
    prevFilters.apiStatusId !== apiStatusId ||
    prevFilters.projectId !== projectId ||
    prevFilters.limit !== limit ||
    prevFilters.sortBy !== sortBy ||
    prevFilters.sortOrder !== sortOrder ||
    prevFilters.priority !== priority ||
    prevFilters.search !== search ||
    lastRefreshSignal !== refreshSignal
  ) {
    setPrevFilters({ apiStatusId, projectId, limit, sortBy, sortOrder, priority, search });
    setLastRefreshSignal(refreshSignal);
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
      const newItems = Array.isArray(data) ? data : (data?.data || []);
      
      // Since the API doesn't provide metadata (pagination, totalItems, etc.), 
      // we infer hasMore based on whether we received a full page of items.
      const hasMoreVal = newItems?.length >= limit;

      setTasks(
        contextKey,
        newItems,
        {
          hasMore: hasMoreVal,
          totalItems: 0,
          page: page,
        },
        page > 1 // append if page > 1, REPLACE if page === 1
      );

      if (contextKey === "all" && newItems?.length > 0) {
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
