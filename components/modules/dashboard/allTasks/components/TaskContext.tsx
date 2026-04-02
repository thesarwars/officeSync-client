/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { createContext, useContext, useState, useMemo } from "react";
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
  projectIdFromUrl: string | null;
  projectFilter: string;
  setProjectFilter: (projectId: string) => void;
  statuses: any[];
  statusesLoading: boolean;
  taskIdFromUrl: string | null;
  parentTaskIdFromUrl: string | null;
  deletedOnly: boolean;
  setDeletedOnly: (deletedOnly: boolean) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider = ({ children }: { children: React.RefObject<React.ReactNode> | any }) => {
  const searchParams = useSearchParams();
  const projectIdFromUrl = useMemo(() => searchParams.get("projectId"), [searchParams]);
  const taskIdFromUrl = useMemo(() => searchParams.get("taskId"), [searchParams]);
  const parentTaskIdFromUrl = useMemo(() => searchParams.get("parentTaskId"), [searchParams]);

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
  const [deletedOnly, setDeletedOnly] = useState(false);

  const { data: statusesData, isLoading: statusesLoading } = useGetTaskStatusesQuery({});
  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

  const value = useMemo(() => ({
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    sortBy,
    setSortBy,
    isDrawerOpen,
    setIsDrawerOpen,
    projectIdFromUrl,
    projectFilter,
    setProjectFilter,
    statuses,
    statusesLoading,
    taskIdFromUrl,
    parentTaskIdFromUrl,
    deletedOnly,
    setDeletedOnly,
  }), [
    statusFilter,
    priorityFilter,
    projectFilter,
    sortBy,
    isDrawerOpen,
    projectIdFromUrl,
    statuses,
    statusesLoading,
    taskIdFromUrl,
    parentTaskIdFromUrl,
    deletedOnly,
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
