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
  moveTask: (taskId: string, fromStatusId: string, toStatusId: string, sortParams?: { sortBy?: string; sortOrder?: string; prioritySort?: string }) => void;
  removeTask: (taskId: string, statusId: string) => void;
  addTask: (task: Task) => void;
}

const TaskDataContext = createContext<TaskDataContextType | undefined>(undefined);

export const TaskDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasksByStatus, setTasksByStatus] = useState<Record<string, StatusTasks>>({});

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
      const sId = task.status?.id || "unassigned";
      const current = prev[sId] || { data: [], hasMore: true, totalItems: 0, lastPage: 0 };
      if (current.data.some(t => t.id === task.id)) return prev;
      return {
        ...prev,
        [sId]: {
          ...current,
          data: [task, ...current.data],
          totalItems: current.totalItems + 1
        }
      };
    });
  }, []);

  const syncGlobalTasks = useCallback((tasks: Task[]) => {
    setTasksByStatus((prev) => {
      const next = { ...prev };
      tasks.forEach(task => {
        const sId = task.status?.id || "unassigned";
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

  const moveTask = useCallback((taskId: string, fromStatusId: string, toStatusId: string, sortParams?: { sortBy?: string; sortOrder?: string; prioritySort?: string }) => {
    setTasksByStatus((prev) => {
      const source = prev[fromStatusId];
      const task = source?.data.find((t) => t.id === taskId);
      
      if (!task) return prev;

      const updatedTask = {
        ...task,
        status: { ...task.status!, id: toStatusId }
      };

      const target = prev[toStatusId] || { data: [], hasMore: true, totalItems: 0, lastPage: 0 };
      
      const newSourceData = source.data.filter((t) => t.id !== taskId);
      const newTargetData = [...target.data.filter(t => t.id !== taskId), updatedTask];

      // Optimistic Sorting if params provided
      if (sortParams?.prioritySort) {
        const prioritySort = sortParams.prioritySort;
        const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };
        newTargetData.sort((a, b) => {
          const pA = a.priority?.toLowerCase() || "";
          const pB = b.priority?.toLowerCase() || "";
          if (prioritySort === "High") return (priorityOrder[pB] || 0) - (priorityOrder[pA] || 0);
          if (prioritySort === "Low") return (priorityOrder[pA] || 0) - (priorityOrder[pB] || 0);
          if (prioritySort === "Medium") {
            const mediumSizedOrder: Record<string, number> = { medium: 3, high: 2, low: 1 };
            return (mediumSizedOrder[pB] || 0) - (mediumSizedOrder[pA] || 0);
          }
          return 0;
        });
      } else if (sortParams?.sortBy) {
        const { sortBy, sortOrder = "asc" } = sortParams;
        newTargetData.sort((a, b) => {
          let valA = (a as any)[sortBy] || "";
          let valB = (b as any)[sortBy] || "";
          
          if (sortBy === "createdAt" || sortBy === "startDate" || sortBy === "endDate") {
            valA = new Date(valA).getTime();
            valB = new Date(valB).getTime();
          }

          if (valA < valB) return sortOrder === "asc" ? -1 : 1;
          if (valA > valB) return sortOrder === "asc" ? 1 : -1;
          return 0;
        });
      }

      return {
        ...prev,
        [fromStatusId]: { ...source, data: newSourceData },
        [toStatusId]: { ...target, data: newTargetData },
      };
    });
  }, []);

  return (
    <TaskDataContext.Provider value={{ tasksByStatus, setTasks, syncGlobalTasks, moveTask, removeTask, addTask }}>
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
    };
  }
  return context;
};
