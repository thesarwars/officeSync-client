import { useState, useCallback, useEffect, useRef } from "react";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import { useGetMyTasksQuery } from "@/lib/api/myApi";
import { useTaskSlice, useTaskActions, useRefreshSignalExternal } from "@/components/modules/dashboard/allTasks/TaskDataContext";
import { Task } from "@/types/tasks/Tasks";

interface UseTaskStatusDataProps {
  statusId?: string;
  projectId?: string;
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
  const { setTasks } = useTaskActions();

  // ── Per-column selector: only THIS column re-renders on its data change ───
  const contextKey = `${rawStatusId || "all"}-${isMyView ? "my" : "all"}${projectId ? `-${projectId}` : ""}`;
  const apiStatusId = rawStatusId === "all" ? undefined : rawStatusId;

  // Subscribe to the external store ONLY for this column's slice.
  // useTaskSlice uses useSyncExternalStore with reference equality —
  // other columns updating will NOT cause this hook to re-render.
  const slice = useTaskSlice(contextKey);

  // Subscribe to refresh signal for filter invalidation
  const refreshSignal = useRefreshSignalExternal();

  // Encode filters + refreshSignal for atomic page reset
  const filterKey = `${apiStatusId ?? ""}-${projectId ?? ""}-${limit}-${sortBy ?? ""}-${sortOrder ?? ""}-${priority ?? ""}-${search ?? ""}-${refreshSignal}`;

  const [pagination, setPagination] = useState({ filterKey, page: 1 });

  // Render-phase atomic reset when filters change
  if (pagination.filterKey !== filterKey) {
    setPagination({ filterKey, page: 1 });
  }

  const page = pagination.page;

  // ── RTK Query ─────────────────────────────────────────────────────────────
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

  // ── Sync API response into the external store ─────────────────────────────
  const lastSyncedData = useRef<unknown>(null);

  useEffect(() => {
    if (!data || data === lastSyncedData.current) return;
    lastSyncedData.current = data;

    const newItems: Task[] = Array.isArray(data) ? data : (data?.data || []);
    const hasMoreVal = newItems?.length >= limit;
    const isAppend = page > 1;

    setTasks(contextKey, newItems, { hasMore: hasMoreVal, totalItems: 0, page }, isAppend);
  }, [data, contextKey, setTasks, page, limit]);

  // ── Fetch next page ───────────────────────────────────────────────────────
  const fetchNextPage = useCallback(() => {
    if (!isFetching && !isLoading && slice.hasMore) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  }, [isFetching, isLoading, slice.hasMore]);

  return {
    tasks: slice.data,
    hasMore: slice.hasMore,
    isFetching,
    isLoading,
    error,
    totalItems: slice.totalItems,
    fetchNextPage,
    isFetchingNextPage: isFetching && page > 1,
  };
};
