/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { createContext, useContext, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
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
  projectIdFromUrl: string | null;
  deletedOnly: boolean;
  setDeletedOnly: (deletedOnly: boolean) => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider = ({ children }: { children: React.RefObject<React.ReactNode> | any }) => {
  const searchParams = useSearchParams();
  const projectIdFromUrl = useMemo(() => searchParams.get("projectId"), [searchParams]);

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("New to Old");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [deletedOnly, setDeletedOnly] = useState(false);

  const { data: statusesData, isLoading: isLoadingStatuses } = useGetProjectStatusesQuery(undefined);
  const statuses = useMemo(() => statusesData?.data || [], [statusesData]);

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
    projectIdFromUrl,
    deletedOnly,
    setDeletedOnly,
  }), [
    statusFilter,
    priorityFilter,
    sortBy,
    statuses,
    isLoadingStatuses,
    isDrawerOpen,
    projectIdFromUrl,
    deletedOnly,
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
