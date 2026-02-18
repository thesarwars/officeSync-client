/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { createContext, useContext, useState, useCallback } from "react";
import { Task } from "@/types/tasks/Tasks";

interface StatusTasks {
  data: Task[];
  hasMore: boolean;
  totalItems: number;
  lastPage: number;
}

interface TaskDataContextType {
  tasksByStatus: Record<string, StatusTasks>;
  setTasks: (statusId: string, tasks: Task[], pagination: { hasMore: boolean; totalItems: number; page: number }, isAppend?: boolean) => void;
  syncGlobalTasks: (tasks: Task[]) => void;
  moveTask: (taskId: string, fromStatusId: string, toStatusId: string, toStatusName: string, toStatusColor: string, sortParams?: { sortBy?: string; sortOrder?: string; priority?: string }) => void;
  removeTask: (taskId: string, statusId: string) => void;
  addTask: (task: Task) => void;
  movingTaskIds: Set<string>;
  setMovingState: (taskId: string, isMoving: boolean) => void;
  refreshSignal: number;
  triggerRefresh: () => void;
}

const TaskDataContext = createContext<TaskDataContextType | undefined>(undefined);

export const TaskDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasksByStatus, setTasksByStatus] = useState<Record<string, StatusTasks>>({});
  const [movingTaskIds, setMovingTaskIds] = useState<Set<string>>(new Set<string>());
  const [refreshSignal, setRefreshSignal] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefreshSignal(prev => prev + 1);
  }, []);

  const setMovingState = useCallback((taskId: string, isMoving: boolean) => {
    setMovingTaskIds((prev) => {
      const newSet = new Set(prev);
      if (isMoving) {
        newSet.add(taskId);
      } else {
        newSet.delete(taskId);
      }
      return newSet;
    });
  }, []);

  const setTasks = useCallback((statusId: string, tasks: Task[], pagination: { hasMore: boolean; totalItems: number; page: number }, isAppend = false) => {
    setTasksByStatus((prev) => {
      const current = prev[statusId] || { data: [], hasMore: true, totalItems: 0, lastPage: 0 };
      const newData = isAppend 
        ? [...current.data, ...tasks.filter(t => !current.data.some(ct => ct.id === t.id))]
        : tasks;
      
      return {
        ...prev,
        [statusId]: {
          data: newData,
          hasMore: pagination.hasMore,
          totalItems: pagination.totalItems,
          lastPage: pagination.page
        },
      };
    });
  }, []);

  const addTask = useCallback((task: Task) => {
    setTasksByStatus((prev) => {
      const newMap = { ...prev };
      const statusId = task?.status?.id || "unassigned";

      Object.keys(newMap).forEach(key => {
        const isAllTasks = key.includes("all-");
        const isMatchStatus = key.startsWith(`${statusId}-`);

        if (isAllTasks || isMatchStatus) {
          const current = newMap[key];
          if (current.data.some(t => t.id === task.id)) return;
          newMap[key] = {
            ...current,
            data: [task, ...current.data],
            totalItems: (current.totalItems || 0) + 1
          };
        }
      });
      return newMap;
    });
  }, []);

  const syncGlobalTasks = useCallback((tasks: Task[]) => {
    setTasksByStatus((prev) => {
      const next = { ...prev };
      tasks.forEach(task => {
        const sId = task?.status?.id || "unassigned";
        if (!next[sId]) {
          next[sId] = { data: [], hasMore: true, totalItems: 0, lastPage: 0 };
        }
        if (!next[sId].data.some(t => t.id === task.id)) {
          next[sId].data = [...next[sId].data, task];
        }
      });
      return next;
    });
  }, []);

  const removeTask = useCallback((taskId: string, statusId: string) => {
    setTasksByStatus((prev) => {
      const current = prev[statusId];
      if (!current) return prev;
      return {
        ...prev,
        [statusId]: { ...current, data: current.data.filter((t) => t.id !== taskId) },
      };
    });
  }, []);

  const moveTask = useCallback((taskId: string, fromStatusId: string, toStatusId: string, toStatusName: string, toStatusColor: string, sortParams?: { sortBy?: string; sortOrder?: string; priority?: string }) => {
    setTasksByStatus((prev) => {
      const newMap = { ...prev };
      let taskToMove: Task | undefined;

      // Find task in any bucket
      for (const key in newMap) {
        const found = newMap[key].data.find(t => t.id === taskId);
        if (found) {
          taskToMove = found;
          break;
        }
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
          newMap[key] = {
            ...currentBucket,
            data: currentBucket.data.map(t => t.id === taskId ? updatedTask : t)
          };
        } else if (isSourceStatus) {
          if (currentBucket.data.some(t => t.id === taskId)) {
            newMap[key] = {
              ...currentBucket,
              data: currentBucket.data.filter(t => t.id !== taskId),
              totalItems: Math.max(0, (currentBucket.totalItems || 0) - 1)
            };
          }
        } else if (isTargetStatus) {
          if (!currentBucket.data.some(t => t.id === taskId)) {
            const newTargetData = [updatedTask, ...currentBucket.data];
            
            // Apply sorting if params provided (reusing existing logic)
            if (sortParams?.priority && sortParams.priority !== "All") {
              const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
              newTargetData.sort((a, b) => (priorityOrder[b.priority?.toLowerCase() || ""] || 0) - (priorityOrder[a.priority?.toLowerCase() || ""] || 0));
            } else if (sortParams?.sortBy) {
              const { sortBy, sortOrder = "asc" } = sortParams;
              newTargetData.sort((a, b) => {
                let valA = (a as any)[sortBy] || "";
                let valB = (b as any)[sortBy] || "";
                if (sortBy.includes("Date") || sortBy === "createdAt") {
                  valA = new Date(valA).getTime();
                  valB = new Date(valB).getTime();
                }
                if (valA < valB) return sortOrder === "asc" ? -1 : 1;
                if (valA > valB) return sortOrder === "asc" ? 1 : -1;
                return 0;
              });
            }

            newMap[key] = {
              ...currentBucket,
              data: newTargetData,
              totalItems: (currentBucket.totalItems || 0) + 1
            };
          } else {
            // Already there, just update
            newMap[key] = {
              ...currentBucket,
              data: currentBucket.data.map(t => t.id === taskId ? updatedTask : t)
            };
          }
        }
      });

      return newMap;
    });
  }, []);

  return (
    <TaskDataContext.Provider value={{ tasksByStatus, setTasks, syncGlobalTasks, moveTask, removeTask, addTask, movingTaskIds, setMovingState, refreshSignal, triggerRefresh }}>
      {children}
    </TaskDataContext.Provider>
  );
};

export const useTaskData = () => {
  const context = useContext(TaskDataContext);
  if (!context) {
    // Return dummy values to prevent app crash if used outside provider
    return {
      tasksByStatus: {},
      setTasks: () => {},
      syncGlobalTasks: () => {},
      moveTask: () => {},
      removeTask: () => {},
      addTask: () => {},
      movingTaskIds: new Set<string>(),
      setMovingState: () => {},
      refreshSignal: 0,
      triggerRefresh: () => {},
    };
  }
  return context;
};
