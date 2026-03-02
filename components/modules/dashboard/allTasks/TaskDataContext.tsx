/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { createContext, useContext, useCallback, useMemo, useSyncExternalStore } from "react";
import { Task } from "@/types/tasks/Tasks";

// ─── Data types ───────────────────────────────────────────────────────────────

interface StatusTasks {
  data: Task[];
  hasMore: boolean;
  totalItems: number;
  lastPage: number;
}

type TasksByStatus = Record<string, StatusTasks>;

// ─── Minimal external store ──────────────────────────────────────────────────
// Higher performance than React Context for high-frequency updates (drag/drop).

type Listener = () => void;

interface TaskStore {
  tasksByStatus: TasksByStatus;
  movingTaskIds: Set<string>;
  refreshSignal: number;
}

function createTaskStore() {
  let state: TaskStore = {
    tasksByStatus: {},
    movingTaskIds: new Set<string>(),
    refreshSignal: 0,
  };
  const listeners = new Set<Listener>();

  function getState() { return state; }

  function setState(updater: (prev: TaskStore) => TaskStore) {
    state = updater(state);
    listeners.forEach(l => l());
  }

  function subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { getState, setState, subscribe };
}

export const taskStore = createTaskStore();

const EMPTY_SLICE: StatusTasks = { data: [], hasMore: true, totalItems: 0, lastPage: 0 };
const EMPTY_SET = new Set<string>();
const EMPTY_OBJECT = {};

// ─── Stable Selectors ─────────────────────────────────────────────────────────

const getTasksByStatusSnapshot = () => taskStore.getState().tasksByStatus;
const getMovingTaskIdsSnapshot = () => taskStore.getState().movingTaskIds;
const getRefreshSignalSnapshot = () => taskStore.getState().refreshSignal;

// ─── Context type definitions ─────────────────────────────────────────────────

interface TaskActionsContextType {
  setTasks: (statusId: string, tasks: Task[], pagination: { hasMore: boolean; totalItems: number; page: number }, isAppend?: boolean) => void;
  syncGlobalTasks: (tasks: Task[]) => void;
  moveTask: (taskId: string, fromStatusId: string, toStatusId: string, toStatusName: string, toStatusColor: string, sortParams?: { sortBy?: string; sortOrder?: string; priority?: string }) => void;
  removeTask: (taskId: string, statusId: string) => void;
  addTask: (task: Task) => void;
  triggerRefresh: () => void;
  setMovingState: (taskId: string, isMoving: boolean) => void;
  getTasksByStatus: () => TasksByStatus; // Access state without subscribing
}

const TaskActionsContext = createContext<TaskActionsContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────
export const TaskDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const setMovingState = useCallback((taskId: string, isMoving: boolean) => {
    taskStore.setState(prev => {
      const newSet = new Set(prev.movingTaskIds);
      if (isMoving) newSet.add(taskId);
      else newSet.delete(taskId);
      return { ...prev, movingTaskIds: newSet };
    });
  }, []);

  const triggerRefresh = useCallback(() => {
    taskStore.setState(prev => ({ ...prev, refreshSignal: prev.refreshSignal + 1 }));
  }, []);

  const setTasks = useCallback((statusId: string, tasks: Task[], pagination: { hasMore: boolean; totalItems: number; page: number }, isAppend = false) => {
    taskStore.setState(prev => {
      const current = prev.tasksByStatus[statusId] || EMPTY_SLICE;
      const newData = isAppend
        ? [...current.data, ...tasks.filter(t => !current.data.some(ct => ct.id === t.id))]
        : tasks;
      return {
        ...prev,
        tasksByStatus: {
          ...prev.tasksByStatus,
          [statusId]: {
            data: newData,
            hasMore: pagination.hasMore,
            totalItems: pagination.totalItems,
            lastPage: pagination.page,
          },
        },
      };
    });
  }, []);

  const addTask = useCallback((task: Task) => {
    taskStore.setState(prev => {
      const newMap = { ...prev.tasksByStatus };
      const statusId = task?.status?.id || "unassigned";
      let updated = false;
      Object.keys(newMap).forEach(key => {
        const isAllTasks = key.includes("all-");
        const isMatchStatus = key.startsWith(`${statusId}-`);
        if (isAllTasks || isMatchStatus) {
          const current = newMap[key];
          if (current.data.some(t => t.id === task.id)) return;
          newMap[key] = { ...current, data: [task, ...current.data], totalItems: (current.totalItems || 0) + 1 };
          updated = true;
        }
      });
      return updated ? { ...prev, tasksByStatus: newMap } : prev;
    });
  }, []);

  const syncGlobalTasks = useCallback((tasks: Task[]) => {
    taskStore.setState(prev => {
      const next = { ...prev.tasksByStatus };
      let updated = false;
      tasks.forEach(task => {
        const sId = task?.status?.id || "unassigned";
        if (!next[sId]) { next[sId] = EMPTY_SLICE; updated = true; }
        if (!next[sId].data.some(t => t.id === task.id)) {
          next[sId] = { ...next[sId], data: [...next[sId].data, task] };
          updated = true;
        }
      });
      return updated ? { ...prev, tasksByStatus: next } : prev;
    });
  }, []);

  const removeTask = useCallback((taskId: string, statusId: string) => {
    taskStore.setState(prev => {
      const current = prev.tasksByStatus[statusId];
      if (!current || !current.data.some(t => t.id === taskId)) return prev;
      return {
        ...prev,
        tasksByStatus: {
          ...prev.tasksByStatus,
          [statusId]: { ...current, data: current.data.filter(t => t.id !== taskId) },
        },
      };
    });
  }, []);

  const moveTask = useCallback((taskId: string, fromStatusId: string, toStatusId: string, toStatusName: string, toStatusColor: string, sortParams?: { sortBy?: string; sortOrder?: string; priority?: string }) => {
    taskStore.setState(prev => {
      const newMap = { ...prev.tasksByStatus };
      let taskToMove: Task | undefined;

      for (const key in newMap) {
        const found = newMap[key].data.find(t => t.id === taskId);
        if (found) { taskToMove = found; break; }
      }

      if (!taskToMove) return prev;

      const updatedTask = {
        ...taskToMove,
        status: { ...taskToMove.status!, id: toStatusId, name: toStatusName, color: toStatusColor }
      };

      Object.keys(newMap).forEach(key => {
        const currentBucket = newMap[key];
        const isAllTasks = key.startsWith("all-");
        const isSourceStatus = key.startsWith(`${fromStatusId}-`);
        const isTargetStatus = key.startsWith(`${toStatusId}-`);

        if (isAllTasks) {
          newMap[key] = { ...currentBucket, data: currentBucket.data.map(t => t.id === taskId ? updatedTask : t) };
        } else if (isSourceStatus) {
          if (currentBucket.data.some(t => t.id === taskId)) {
            newMap[key] = { ...currentBucket, data: currentBucket.data.filter(t => t.id !== taskId), totalItems: Math.max(0, (currentBucket.totalItems || 0) - 1) };
          }
        } else if (isTargetStatus) {
          if (!currentBucket.data.some(t => t.id === taskId)) {
            const newTargetData = [updatedTask, ...currentBucket.data];
            if (sortParams?.sortBy) {
              const { sortBy, sortOrder = "asc" } = sortParams;
              newTargetData.sort((a, b) => {
                let valA = (a as any)[sortBy] || "";
                let valB = (b as any)[sortBy] || "";
                if (sortBy.includes("Date") || sortBy === "createdAt") { valA = new Date(valA).getTime(); valB = new Date(valB).getTime(); }
                if (valA < valB) return sortOrder === "asc" ? -1 : 1;
                if (valA > valB) return sortOrder === "asc" ? 1 : -1;
                return 0;
              });
            }
            newMap[key] = { ...currentBucket, data: newTargetData, totalItems: (currentBucket.totalItems || 0) + 1 };
          } else {
            newMap[key] = { ...currentBucket, data: currentBucket.data.map(t => t.id === taskId ? updatedTask : t) };
          }
        }
      });

      return { ...prev, tasksByStatus: newMap };
    });
  }, []);

  const getTasksByStatus = useCallback(() => taskStore.getState().tasksByStatus, []);

  const actionsValue = useMemo<TaskActionsContextType>(() => ({
    setTasks, syncGlobalTasks, moveTask, removeTask, addTask, triggerRefresh, setMovingState, getTasksByStatus
  }), [setTasks, syncGlobalTasks, moveTask, removeTask, addTask, triggerRefresh, setMovingState, getTasksByStatus]);

  return (
    <TaskActionsContext.Provider value={actionsValue}>
      {children}
    </TaskActionsContext.Provider>
  );
};

// ─── Granular Data Reading Hooks (Bypass Context Cascade) ─────────────────────

/** Stable mutation callbacks. Does NOT trigger re-renders when data changes. */
export const useTaskActions = () => {
  const context = useContext(TaskActionsContext);
  if (!context) {
    return {
      setTasks: () => {},
      syncGlobalTasks: () => {},
      moveTask: () => {},
      removeTask: () => {},
      addTask: () => {},
      triggerRefresh: () => {},
      setMovingState: () => {},
      getTasksByStatus: () => ({}),
    } as TaskActionsContextType;
  }
  return context;
};

/** Re-renders ONLY when the specific column slice changes. */
export function useTaskSlice(contextKey: string): StatusTasks {
  const getSnapshot = useCallback(
    () => taskStore.getState().tasksByStatus[contextKey] ?? EMPTY_SLICE,
    [contextKey]
  );
  return useSyncExternalStore(taskStore.subscribe, getSnapshot, () => EMPTY_SLICE);
}

/** Re-renders ONLY when movingTaskIds set changes. */
export const useTaskMovingState = () => {
  const movingTaskIds = useSyncExternalStore(
    taskStore.subscribe,
    getMovingTaskIdsSnapshot,
    () => EMPTY_SET
  );
  const { setMovingState } = useTaskActions();
  return { movingTaskIds, setMovingState };
};

/** Re-renders ONLY when global refresh is triggered. */
export function useRefreshSignalExternal() {
  return useSyncExternalStore(
    taskStore.subscribe,
    getRefreshSignalSnapshot,
    () => 0
  );
}

/** 
 * Compatibility hook — handles subscription to tasksByStatus and refreshSignal separately.
 * Note: Subscribing to tasksByStatus causes re-renders on ANY task change across ALL columns.
 */
export const useTaskDataStore = () => {
  const tasksByStatus = useSyncExternalStore(
    taskStore.subscribe,
    getTasksByStatusSnapshot,
    () => EMPTY_OBJECT as TasksByStatus
  );
  const refreshSignal = useSyncExternalStore(
    taskStore.subscribe,
    getRefreshSignalSnapshot,
    () => 0
  );

  return useMemo(() => ({
    tasksByStatus,
    refreshSignal,
  }), [tasksByStatus, refreshSignal]);
};

/** Compatibility alias — use granular hooks above for new code. */
export const useTaskData = () => {
  const { tasksByStatus, refreshSignal } = useTaskDataStore();
  const actions = useTaskActions();
  const { movingTaskIds } = useTaskMovingState();
  
  return useMemo(() => ({
    tasksByStatus,
    refreshSignal,
    movingTaskIds,
    ...actions,
  }), [tasksByStatus, refreshSignal, movingTaskIds, actions]);
};
