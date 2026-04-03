import { useState, useCallback, useEffect } from "react";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import { useGetMyTasksQuery } from "@/lib/api/myApi";
import { taskStore, useTaskSlice, useTaskActions, useRefreshSignalExternal } from "@/components/modules/dashboard/allTasks/TaskDataContext";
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
  parentOnly?: boolean;
  parentTaskId?: string;
  deletedOnly?: boolean;
  /** 
   * When true, the Gantt filterKey will NOT include the global refreshSignal.
   * Use this in Gantt views which manage their own cache via subscribers and
   * must not re-spin on every board-level store mutation (drag-drop, etc.).
   */
  ignoreRefreshSignal?: boolean;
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
  parentOnly = false,
  parentTaskId,
  deletedOnly = false,
  ignoreRefreshSignal = false,
}: UseTaskStatusDataProps) => {
  const { setTasks } = useTaskActions();

  // ── Per-column selector: only THIS column re-renders on its data change ───
  const apiProjectId = projectId && projectId !== "All" ? projectId : undefined;
  const contextKey = `${rawStatusId || "all"}-${isMyView ? "my" : "all"}${apiProjectId ? `-${apiProjectId}` : ""}${parentTaskId ? `-${parentTaskId}` : ""}`;
  const apiStatusId = rawStatusId === "all" ? undefined : rawStatusId;

  // Subscribe to the external store ONLY for this column's slice.
  // useTaskSlice uses useSyncExternalStore with reference equality —
  // other columns updating will NOT cause this hook to re-render.
  const slice = useTaskSlice(contextKey);

  // Subscribe to refresh signal for filter invalidation.
  // NOTE: Gantt views pass ignoreRefreshSignal=true — the Gantt manages its
  // own cache via TaskGanttQuerySubscriber, so board-level refresh events
  // (drag-drop, card mutations) must NOT cause the Gantt to reset its filterKey.
  const refreshSignal = useRefreshSignalExternal();
  const effectiveRefreshSignal = ignoreRefreshSignal ? 0 : refreshSignal;

  // Encode filters + refreshSignal for atomic page reset
  const filterKey = `${apiStatusId ?? ""}|${apiProjectId ?? ""}|${parentTaskId ?? ""}|${limit}|${sortBy ?? ""}|${sortOrder ?? ""}|${priority ?? ""}|${search ?? ""}|${isMyView}|${parentOnly}|${deletedOnly}|${effectiveRefreshSignal}`;
  const [pagination, setPagination] = useState({ filterKey, page: 1 });

  const { clearTasks } = useTaskActions();

  // 1. React 19 Recommended Pattern: Adjust state during render if it's based on props.
  const propsFilterChanged = pagination.filterKey !== filterKey;
  if (propsFilterChanged) {
    setPagination({ filterKey, page: 1 });
  }

  // 2. Sync external store: Clear data if the store's key doesn't match our current pagination key.
  //
  // CRITICAL: slice.filterKey must NOT be a React dep of this effect.
  // If it were → clearTasks() updates store → slice re-renders hook → effect re-fires → loop.
  // Solution: read taskStore.getState() synchronously inside the effect body.
  // taskStore is a module-level singleton — reading it never triggers a React render.
  useEffect(() => {
    const liveSlice = taskStore.getState().tasksByStatus[contextKey];
    if (!liveSlice || liveSlice.filterKey !== pagination.filterKey) {
      clearTasks(contextKey, pagination.filterKey);
    }
  }, [pagination.filterKey, contextKey, clearTasks]);

  const page = pagination.page;

  // 3. Status Check: Is the data in the store actually for our current filters?
  const isCorrectDataInStore = !propsFilterChanged && slice.filterKey === pagination.filterKey;
  const tasks = isCorrectDataInStore ? (slice?.data || []) : [];

  // ── RTK Query ─────────────────────────────────────────────────────────────
  const allTasksQuery = useGetAllTasksQuery(
    {
      statusId: apiStatusId,
      projectId: projectId && projectId !== "All" ? projectId : undefined,
      limit,
      sortBy,
      sortOrder,
      priority: priority !== "All" ? priority?.toLowerCase() : undefined,
      search,
      page,
      parentOnly,
      parentTaskId,
      deletedOnly,
    },
    { skip: skip || isMyView }
  );

  const myTasksQuery = useGetMyTasksQuery(
    {
      statusId: apiStatusId,
      projectId: projectId && projectId !== "All" ? projectId : undefined,
      limit,
      sortBy,
      sortOrder,
      priority: priority !== "All" ? priority?.toLowerCase() : undefined,
      search,
      page,
      parentOnly,
      deletedOnly,
    },
    { skip: skip || !isMyView }
  );

  const { data, isFetching, isLoading, error } = isMyView ? myTasksQuery : allTasksQuery;

  // ── Sync API response into the external store ─────────────────────────────
  useEffect(() => {
    if (data && !isFetching && !isLoading) {
      const newItems: Task[] = Array.isArray(data) ? data : (data?.data || []);
      const hasMoreVal = newItems?.length >= limit;
      const isAppend = page > 1;

      setTasks(
        contextKey, 
        newItems, 
        { 
            hasMore: hasMoreVal, 
            totalItems: 0, 
            page, 
            filterKey: pagination.filterKey 
        }, 
        isAppend
      );
    }
  }, [data, isFetching, isLoading, contextKey, setTasks, page, limit, pagination.filterKey]);

  // ── Fetch next page ───────────────────────────────────────────────────────
  const fetchNextPage = useCallback(() => {
    if (!isFetching && !isLoading && !propsFilterChanged && slice.hasMore) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  }, [isFetching, isLoading, propsFilterChanged, slice.hasMore]);

  return {
    tasks,
    hasMore: slice.hasMore,
    isFetching: isFetching || propsFilterChanged || !isCorrectDataInStore,
    isLoading: isLoading || isFetching || propsFilterChanged || !isCorrectDataInStore,
    error,
    totalItems: slice.totalItems,
    fetchNextPage,
    isFetchingNextPage: (isFetching || propsFilterChanged || !isCorrectDataInStore) && page > 1,
  };
};
