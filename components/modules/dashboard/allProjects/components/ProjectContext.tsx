/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { createContext, useContext, useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useGetProjectStatusesQuery } from "@/lib/api/settingsApi";

interface ProjectContextType {
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  priorityFilter: string;
  setPriorityFilter: (priority: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  statuses: any[];
  isLoadingStatuses: boolean;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  ganttViewMode: "daily" | "monthly";
  setGanttViewMode: React.Dispatch<React.SetStateAction<"daily" | "monthly">>;
  ganttScrollToToday: boolean;
  setGanttScrollToToday: (scroll: boolean) => void;
  handleTodayClick: () => void;
  handleMonthlyClick: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider = ({ children }: { children: React.ReactNode }) => {
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("New to Old");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [ganttViewMode, setGanttViewMode] = useState<"daily" | "monthly">("daily");
  const [ganttScrollToToday, setGanttScrollToToday] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { data: statusesData, isLoading: isLoadingStatuses } = useGetProjectStatusesQuery(undefined);
  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);
  // console.log("statusesData from project context", statusesData);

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
    statuses,
    isLoadingStatuses,
    isDrawerOpen,
    setIsDrawerOpen,
    ganttViewMode,
    setGanttViewMode,
    ganttScrollToToday,
    setGanttScrollToToday,
    handleTodayClick,
    handleMonthlyClick,
  }), [
    statusFilter,
    priorityFilter,
    sortBy,
    statuses,
    isLoadingStatuses,
    isDrawerOpen,
    ganttViewMode,
    ganttScrollToToday,
    handleTodayClick,
    handleMonthlyClick,
  ]);

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
};

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error("useProject must be used within a ProjectProvider");
  }
  return context;
};
