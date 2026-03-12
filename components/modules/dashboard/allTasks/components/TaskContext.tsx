/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { createContext, useContext, useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useGetTaskStatusesQuery } from "@/lib/api/settingsApi";

interface TaskContextType {
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  priorityFilter: string;
  setPriorityFilter: (priority: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  ganttScrollToToday: boolean;
  setGanttScrollToToday: (scroll: boolean) => void;
  ganttViewMode: "daily" | "monthly";
  setGanttViewMode: React.Dispatch<React.SetStateAction<"daily" | "monthly">>;
  handleTodayClick: () => void;
  handleMonthlyClick: () => void;
  projectIdFromUrl: string | null;
  projectFilter: string;
  setProjectFilter: (projectId: string) => void;
  statuses: any[];
  statusesLoading: boolean;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider = ({ children }: { children: React.ReactNode }) => {
  const searchParams = useSearchParams();
  const projectIdFromUrl = useMemo(() => searchParams.get("projectId"), [searchParams]);

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState(() => projectIdFromUrl || "All");
  const [prevProjectId, setPrevProjectId] = useState(projectIdFromUrl);

  // Sync projectFilter with URL (Render-phase update)
  if (projectIdFromUrl !== prevProjectId) {
    setPrevProjectId(projectIdFromUrl);
    setProjectFilter(projectIdFromUrl || "All");
  }

  const [sortBy, setSortBy] = useState("New to Old");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [ganttScrollToToday, setGanttScrollToToday] = useState(false);
  const [ganttViewMode, setGanttViewMode] = useState<"daily" | "monthly">("daily");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { data: statusesData, isLoading: statusesLoading } = useGetTaskStatusesQuery({});
  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleTodayClick = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setGanttViewMode("daily");
    setGanttScrollToToday(true);
    timeoutRef.current = setTimeout(() => {
      setGanttScrollToToday(false);
      timeoutRef.current = null;
    }, 100);
  }, []);

  const handleMonthlyClick = useCallback(() => {
    setGanttViewMode((prev) => (prev === "daily" ? "monthly" : "daily"));
  }, []);

  const value = useMemo(() => ({
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    sortBy,
    setSortBy,
    isDrawerOpen,
    setIsDrawerOpen,
    ganttScrollToToday,
    setGanttScrollToToday,
    ganttViewMode,
    setGanttViewMode,
    handleTodayClick,
    handleMonthlyClick,
    projectIdFromUrl,
    projectFilter,
    setProjectFilter,
    statuses,
    statusesLoading,
  }), [
    statusFilter,
    priorityFilter,
    projectFilter,
    sortBy,
    isDrawerOpen,
    ganttScrollToToday,
    ganttViewMode,
    handleTodayClick,
    handleMonthlyClick,
    projectIdFromUrl,
    statuses,
    statusesLoading,
  ]);

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTask = () => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error("useTask must be used within a TaskProvider");
  }
  return context;
};
