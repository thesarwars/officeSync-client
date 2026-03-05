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
  taskIdToStatusId: Map<string, string>; // Maps taskId -> statusId
  allTasks: Map<string, Task>;           // Maps taskId -> Task object for O(1) lookup
  movingTaskIds: Set<string>;
  refreshSignal: number;
  activeTask: Task | null;               // Currently dragged task — owned by store, not component state
}

function createTaskStore() {
  let state: TaskStore = {
    tasksByStatus: {},
    taskIdToStatusId: new Map(),
    allTasks: new Map(),
    movingTaskIds: new Set<string>(),
    refreshSignal: 0,
    activeTask: null,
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

// ─── Utility: Optimized Sorting ───────────────────────────────────────────────

const sortTasks = (tasks: Task[], sortBy?: string, sortOrder: string = "asc"): Task[] => {
  if (!sortBy) return tasks;
  
  return [...tasks].sort((a, b) => {
    let valA = (a as any)[sortBy] || "";
    let valB = (b as any)[sortBy] || "";
    
    if (sortBy.includes("Date") || sortBy === "createdAt") {
      valA = valA ? new Date(valA).getTime() : 0;
      valB = valB ? new Date(valB).getTime() : 0;
    }
    
    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });
};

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
  setActiveDragTask: (task: Task | null) => void;
  getTasksByStatus: () => TasksByStatus; // Access state without subscribing
}

const TaskActionsContext = createContext<TaskActionsContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────
export const TaskDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const setMovingState = useCallback((taskId: string, isMoving: boolean) => {
    taskStore.setState(prev => {
      if (prev.movingTaskIds.has(taskId) === isMoving) return prev;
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
      
      // O(N) deduplication using Set
      const currentIds = new Set(current.data.map(t => t.id));
      const uniqueNewTasks = isAppend ? tasks.filter(t => !currentIds.has(t.id)) : tasks;
      const newData = isAppend ? [...current.data, ...uniqueNewTasks] : tasks;
      
      const newTaskIdToStatusId = new Map(prev.taskIdToStatusId);
      const newAllTasks = new Map(prev.allTasks);
      
      tasks.forEach(task => {
        newAllTasks.set(task.id, task);
        // We only map primary status buckets (excluding composite filter keys if possible, but for simplicity we map all)
        // If it's a specific status bucket (not 'all-'), update lookup
        if (!statusId.startsWith('all-')) {
          const baseStatusId = statusId.split('-')[0];
          newTaskIdToStatusId.set(task.id, baseStatusId);
        }
      });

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
        taskIdToStatusId: newTaskIdToStatusId,
        allTasks: newAllTasks,
      };
    });
  }, []);

  const addTask = useCallback((task: Task) => {
    taskStore.setState(prev => {
      const statusId = task?.status?.id || "unassigned";
      const newMap = { ...prev.tasksByStatus };
      const newTaskIdToStatusId = new Map(prev.taskIdToStatusId);
      const newAllTasks = new Map(prev.allTasks);

      newTaskIdToStatusId.set(task.id, statusId);
      newAllTasks.set(task.id, task);

      // Collect only the relevant bucket keys up-front, then build a Set per bucket
      // so each "already in bucket?" check is O(1) instead of O(N).
      const relevantKeys = Object.keys(newMap).filter(
        key => key.includes("all-") || key.startsWith(`${statusId}-`)
      );
      const bucketSets = new Map(
        relevantKeys.map(key => [key, new Set(newMap[key].data.map(t => t.id))])
      );

      let updated = false;
      relevantKeys.forEach(key => {
        const bucketIds = bucketSets.get(key)!;
        if (bucketIds.has(task.id)) return; // O(1) ✓
        const current = newMap[key];
        newMap[key] = { ...current, data: [task, ...current.data], totalItems: (current.totalItems || 0) + 1 };
        updated = true;
      });

      if (!updated) {
        // Task wasn't added to any bucket. If it's truly brand-new (not in allTasks yet)
        // we still persist the updated Maps; otherwise bail out.
        if (prev.allTasks.get(task.id)) return prev;
      }

      return {
        ...prev,
        tasksByStatus: newMap,
        taskIdToStatusId: newTaskIdToStatusId,
        allTasks: newAllTasks,
      };
    });
  }, []);

  const syncGlobalTasks = useCallback((tasks: Task[]) => {
    taskStore.setState(prev => {
      const next = { ...prev.tasksByStatus };
      const newTaskIdToStatusId = new Map(prev.taskIdToStatusId);
      const newAllTasks = new Map(prev.allTasks);
      let updated = false;

      // Build a Set of existing IDs for each bucket ONCE before the loop.
      // This turns the inner duplicate check from O(N) → O(1) per task.
      const bucketIdSets = new Map<string, Set<string>>(
        Object.keys(next).map(key => [key, new Set(next[key].data.map(t => t.id))])
      );

      tasks.forEach(task => {
        const sId = task?.status?.id || "unassigned";
        newTaskIdToStatusId.set(task.id, sId);
        newAllTasks.set(task.id, task);

        if (!next[sId]) {
          next[sId] = EMPTY_SLICE;
          bucketIdSets.set(sId, new Set()); // init its Set alongside the bucket
          updated = true;
        }

        const bucketIds = bucketIdSets.get(sId)!;
        if (!bucketIds.has(task.id)) { // O(1) ✓
          next[sId] = { ...next[sId], data: [...next[sId].data, task] };
          bucketIds.add(task.id); // keep Set in sync for subsequent tasks
          updated = true;
        }
      });

      // Update state if buckets changed OR if any task object reference changed
      const mapsChanged = tasks.some(t => prev.allTasks.get(t.id) !== t);
      if (!updated && !mapsChanged) return prev;

      return {
        ...prev,
        tasksByStatus: next,
        taskIdToStatusId: newTaskIdToStatusId,
        allTasks: newAllTasks,
      };
    });
  }, []);

  const removeTask = useCallback((taskId: string, statusId: string) => {
    taskStore.setState(prev => {
      const current = prev.tasksByStatus[statusId];
      if (!current || !current.data.some(t => t.id === taskId)) return prev;
      
      // If removed from everywhere (which usually removeTask implies for that specific column),
      // we could clean up maps, but since one task can be in multiple columns, we only cleanup if needed or just leave maps as cache.
      // For safety, let's keep maps as long as task exists in ANY bucket.
      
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
      // O(1) task lookup using allTasks map
      const taskToMove = prev.allTasks.get(taskId);
      if (!taskToMove) return prev;

      const updatedTask = {
        ...taskToMove,
        status: { ...taskToMove.status!, id: toStatusId, name: toStatusName, color: toStatusColor }
      };
      
      const newTaskIdToStatusId = new Map(prev.taskIdToStatusId);
      const newAllTasks = new Map(prev.allTasks);
      newTaskIdToStatusId.set(taskId, toStatusId);
      newAllTasks.set(taskId, updatedTask);

      // ─── Targeted bucket updates ─────────────────────────────────────────────
      // Instead of iterating over ALL keys, we directly compute the keys that
      // need updating: source bucket, target bucket, and any "all-" buckets.
      // This prevents unrelated TaskColumns from re-rendering (Context Cascade).
      const newMap = { ...prev.tasksByStatus };

      Object.keys(newMap).forEach(key => {
        const isAllBucket = key.startsWith("all-");
        const isSourceBucket = !isAllBucket && key.startsWith(`${fromStatusId}-`);
        const isTargetBucket = !isAllBucket && key.startsWith(`${toStatusId}-`);

        // Skip buckets that are not involved in this move
        if (!isAllBucket && !isSourceBucket && !isTargetBucket) return;

        const currentBucket = newMap[key];

        if (isAllBucket) {
          // Only update reference if the task is actually in this bucket
          const taskIndex = currentBucket.data.findIndex(t => t.id === taskId);
          if (taskIndex === -1) return;
          const newData = [...currentBucket.data];
          newData[taskIndex] = updatedTask;
          newMap[key] = { ...currentBucket, data: newData };
        } else if (isSourceBucket) {
          if (!currentBucket.data.some(t => t.id === taskId)) return;
          newMap[key] = {
            ...currentBucket,
            data: currentBucket.data.filter(t => t.id !== taskId),
            totalItems: Math.max(0, (currentBucket.totalItems || 0) - 1),
          };
        } else if (isTargetBucket) {
          if (currentBucket.data.some(t => t.id === taskId)) {
            // Task already in target — just update its metadata
            newMap[key] = { ...currentBucket, data: currentBucket.data.map(t => t.id === taskId ? updatedTask : t) };
          } else {
            const newTargetData = [updatedTask, ...currentBucket.data];
            const sortedData = sortTasks(newTargetData, sortParams?.sortBy, sortParams?.sortOrder as "asc" | "desc");
            newMap[key] = { ...currentBucket, data: sortedData, totalItems: (currentBucket.totalItems || 0) + 1 };
          }
        }
      });

      return { 
        ...prev, 
        tasksByStatus: newMap, 
        taskIdToStatusId: newTaskIdToStatusId,
        allTasks: newAllTasks
      };
    });
  }, []);

  const setActiveDragTask = useCallback((task: Task | null) => {
    taskStore.setState(prev => {
      if (prev.activeTask === task) return prev;
      return { ...prev, activeTask: task };
    });
  }, []);

  const getTasksByStatus = useCallback(() => taskStore.getState().tasksByStatus, []);

  const actionsValue = useMemo<TaskActionsContextType>(() => ({
    setTasks, syncGlobalTasks, moveTask, removeTask, addTask,
    triggerRefresh, setMovingState, setActiveDragTask, getTasksByStatus,
  }), [setTasks, syncGlobalTasks, moveTask, removeTask, addTask,
      triggerRefresh, setMovingState, setActiveDragTask, getTasksByStatus]);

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
      setActiveDragTask: () => {},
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

/** 
 * Granular hook — re-renders ONLY when THIS SPECIFIC task's moving state changes.
 * Use this instead of useTaskMovingState() in TaskCard to avoid global re-renders.
 */
export function useIsTaskMoving(taskId: string): boolean {
  const getSnapshot = useCallback(
    () => taskStore.getState().movingTaskIds.has(taskId),
    [taskId]
  );
  return useSyncExternalStore(taskStore.subscribe, getSnapshot, () => false);
}

/** Re-renders ONLY when global refresh is triggered. */
export function useRefreshSignalExternal() {
  return useSyncExternalStore(
    taskStore.subscribe,
    getRefreshSignalSnapshot,
    () => 0
  );
}

/**
 * Granular hook — ONLY the DragOverlay subscribes to activeTask changes.
 * TaskBoard itself does NOT maintain activeTask in useState, so it never
 * re-renders during drag. This is the key fix for the 21+ render problem.
 */
export function useActiveDragTask(): Task | null {
  const getSnapshot = useCallback(() => taskStore.getState().activeTask, []);
  return useSyncExternalStore(taskStore.subscribe, getSnapshot, () => null);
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
