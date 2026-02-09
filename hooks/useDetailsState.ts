/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useRef, useMemo, useEffect, useCallback } from "react";
import { toast } from "sonner";
import useDebounce from "@/hooks/useDebounce";
import { useOptimisticHandover } from "@/hooks/useOptimisticHandover";
import { useGetTaskStatusesQuery, useGetTaskLabelsQuery, useGetProjectStatusesQuery } from "@/lib/api/settingsApi";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";

interface UseDetailsStateOptions<T> {
  entity: T | undefined;
  updateMutation: any;
  entityType: "project" | "task";
  onSuccess?: () => void;
}

export function useDetailsState<T extends Record<string, any>>({
  entity,
  updateMutation,
  entityType,
  onSuccess
}: UseDetailsStateOptions<T>) {
  // Metadata fetch
  const { data: projectStatuses } = useGetProjectStatusesQuery({}, { skip: entityType !== "project" });
  const { data: taskStatuses } = useGetTaskStatusesQuery({}, { skip: entityType !== "task" });
  const { data: teamsData } = useGetTeamsQuery({});
  const { data: membersData } = useGetMembersQuery({});
  
  // Projects pagination and search state
  const [projectSearch, setProjectSearch] = useState("");
  const [projectPage, setProjectPage] = useState(1);
  const debouncedProjectSearch = useDebounce(projectSearch, 600);

  const { data: projectsResponse, isFetching: isProjectsFetching } = useGetAllProjectsQuery({
    search: debouncedProjectSearch,
    page: projectPage,
    limit: 20
  }, { skip: entityType !== "task" });

  const [accumulatedProjects, setAccumulatedProjects] = useState<any[]>([]);
  const [hasMoreProjects, setHasMoreProjects] = useState(true);


    const entityRef = useRef(entity);

       // --- Assignee Sync ---
  const [localAssignees, setLocalAssignees] = useState<string[]>([]);
  const debouncedAssignees = useDebounce(localAssignees, 1000);
  const lastSyncedIdsRef = useRef<string | null>(null); 
  const skipNextDebounce = useRef<boolean>(false);
  const isHydrated = useRef<boolean>(false);


  // FIX: Avoid cascading renders by using queueMicrotask for state updates in useEffect
  useEffect(() => {
    queueMicrotask(() => {
      setProjectPage(1);
      setAccumulatedProjects([]);
      setHasMoreProjects(true);
    });
  }, [debouncedProjectSearch]);

  useEffect(() => {
    if (projectsResponse) {
      const newItems = Array.isArray(projectsResponse.data) ? projectsResponse.data : 
                       (Array.isArray(projectsResponse) ? projectsResponse : []);
      
      queueMicrotask(() => {
        setHasMoreProjects(newItems.length >= 20);
        setAccumulatedProjects(prev => {
          if (projectPage === 1) return newItems;
          const existingIds = new Set(prev.map(p => p.id));
          const filteredNew = newItems.filter((p: any) => !existingIds.has(p.id));
          return [...prev, ...filteredNew];
        });
      });
    }
  }, [projectsResponse, projectPage]);

  const handleProjectSearch = (query: string) => {
    setProjectSearch(query);
  };

  const handleLoadMoreProjects = useCallback(() => {
    if (hasMoreProjects && !isProjectsFetching) {
      setProjectPage(prev => prev + 1);
    }
  }, [hasMoreProjects, isProjectsFetching]);

  const { data: labelsData } = useGetTaskLabelsQuery({}, { skip: entityType !== "task" });
  const statusesData = entityType === "project" ? projectStatuses : taskStatuses;

  const {
    displayData: rawDisplayData,
    updateOptimistic,
    clearOptimistic,
  } = useOptimisticHandover<T>(entity);


  useEffect(() => { entityRef.current = entity; }, [entity]);

  // Enriched Display Data
  const displayData = useMemo(() => {
    if (!rawDisplayData) return null;
    const enriched = { ...rawDisplayData } as any;

    const statusMap = new Map<string, any>(statusesData?.data?.map((s: any) => [String(s.id), s]) || []);
    const teamMap = new Map<string, any>(teamsData?.data?.map((t: any) => [String(t.id), t]) || []);
    const memberMap = new Map<string, any>(membersData?.data?.map((m: any) => [String(m.id), m]) || []);
    const projectMap = new Map<string, any>(accumulatedProjects.map((p: any) => [String(p.id), p]));
    const labelMap = new Map<string, any>(labelsData?.data?.map((l: any) => [String(l.id), l]) || []);

    const resolve = (item: any, map: Map<string, any>) => {
      const id = item?.id || item;
      return id ? map.get(String(id)) || item : item;
    };

    if (enriched.status) enriched.status = resolve(enriched.status, statusMap);
    if (enriched.team) enriched.team = resolve(enriched.team, teamMap);
    if (entityType === "project" && enriched.lead) enriched.lead = resolve(enriched.lead, memberMap);
    
    if (entityType === "task") {
      if (enriched.project) enriched.project = resolve(enriched.project, projectMap);
      if (Array.isArray(enriched.activeLabels)) {
        enriched.activeLabels = enriched.activeLabels.map((l: any) => resolve(l, labelMap));
      }
    }

    if (Array.isArray(enriched.assignees)) {
      enriched.assignees = enriched.assignees.map((a: any) => resolve(a, memberMap));
    }

    return enriched as T;
  }, [rawDisplayData, statusesData, teamsData, membersData, accumulatedProjects, labelsData, entityType]);

  // --- API Update Handler ---
  const handleFieldUpdate = useCallback(async (field: string, value: any) => {
    const currentEntity = entityRef.current;
    if (!currentEntity?.id) return;

    let apiField = field;
    let apiValue = value;

    // Field Mapping & Optimistic Updates
    if (field === "status") {
      apiField = "statusId";
      const statusObj = statusesData?.data?.find((s: any) => String(s.id) === String(value));
      if (statusObj) updateOptimistic({ status: statusObj } as any);
    } else if (field === "project") {
      apiField = "projectId"; // FIXED: Corrected mapping for project
      const projectObj = accumulatedProjects.find((p: any) => String(p.id) === String(value));
      if (projectObj) updateOptimistic({ project: projectObj } as any);
    } else if (field === "team") {
      apiField = "teamId"; // FIXED: Corrected mapping for team
      const teamObj = teamsData?.data?.find((t: any) => String(t.id) === String(value));
      if (teamObj) updateOptimistic({ team: teamObj } as any);
    } else if (field === "labels" || field === "label") {
      apiField = "labelIds"; // FIXED: Corrected mapping for labels
      const ids = Array.isArray(value) ? value.map(id => String(id)) : [String(value)];
      apiValue = ids;
      const selectedLabels = labelsData?.data?.filter((l: any) => ids.includes(String(l.id)));
      updateOptimistic({ activeLabels: selectedLabels } as any);
    } else if (field === "lead" && entityType === "project") {
        apiField = "leadId";
        const leadObj = membersData?.data?.find((m: any) => String(m.id) === String(value));
        if (leadObj) updateOptimistic({ lead: leadObj } as any);
    } else if (field === "budget") {
      apiValue = value === "" ? null : Number(value);
      updateOptimistic({ budget: apiValue } as any);
    } else if (field === "assignees") {
      const selectedMembers = membersData?.data?.filter((m: any) => 
        value.some((id: any) => String(id) === String(m.id))
      );
      updateOptimistic({ assignees: selectedMembers } as any);
    } else {
      updateOptimistic({ [field]: value } as any);
    }

    try {
      const res = await updateMutation({ id: currentEntity.id, data: { [apiField]: apiValue } }).unwrap();
      if (!res.success) {
        toast.error(res.message || "Update failed");
        clearOptimistic();
      } else {
        onSuccess?.();
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Error updating field");
      clearOptimistic();
    }
    // Removed entityType from dependency to satisfy linter
  }, [statusesData, membersData, teamsData, accumulatedProjects, labelsData, updateOptimistic, updateMutation, clearOptimistic, onSuccess, entityType]);



  useEffect(() => {
    if (entity) {
      const serverAssignees = entity.assignees || [];
      const currentServerIds = serverAssignees.map((a: any) => String(a.id)).sort().join(",");
      if (currentServerIds !== lastSyncedIdsRef.current) {
        lastSyncedIdsRef.current = currentServerIds;
        skipNextDebounce.current = true;
        queueMicrotask(() => {
          setLocalAssignees(serverAssignees.map((a: any) => String(a.id)));
          isHydrated.current = true;
        });
      }
    }
  }, [entity]);

  useEffect(() => {
    if (!isHydrated.current || !entity?.id) return;
    if (skipNextDebounce.current) {
      skipNextDebounce.current = false;
      return;
    }
    const localIdStr = [...debouncedAssignees].sort().join(",");
    if (localIdStr !== lastSyncedIdsRef.current) {
      lastSyncedIdsRef.current = localIdStr;
      handleFieldUpdate("assignees", debouncedAssignees);
    }
  }, [debouncedAssignees, handleFieldUpdate, entity?.id]);

  // const metadata = useMemo(() => ({
  //   statuses: statusesData?.data,
  //   teams: teamsData?.data,
  //   members: membersData?.data,
  //   projects: {
  //     items: accumulatedProjects,
  //     hasMore: hasMoreProjects,
  //     isFetching: isProjectsFetching,
  //     handleSearch: handleProjectSearch,
  //     handleLoadMore: handleLoadMoreProjects,
  //     searchQuery: projectSearch
  //   },
  //   labels: labelsData?.data
  // }), [statusesData, teamsData, membersData, accumulatedProjects, hasMoreProjects, isProjectsFetching, handleLoadMoreProjects, projectSearch, labelsData]);

const projectMetadata = useMemo(() => ({
  items: accumulatedProjects,
  hasMore: hasMoreProjects,
  isFetching: isProjectsFetching,
  handleSearch: handleProjectSearch,
  handleLoadMore: handleLoadMoreProjects,
  searchQuery: projectSearch
}), [accumulatedProjects, hasMoreProjects, isProjectsFetching, handleLoadMoreProjects, projectSearch]);

const metadata = useMemo(() => ({
  statuses: statusesData?.data,
  teams: teamsData?.data,
  members: membersData?.data,
  projects: projectMetadata,
  labels: labelsData?.data
}), [statusesData, teamsData, membersData, projectMetadata, labelsData]);

  return useMemo(() => ({
    displayData,
    handleFieldUpdate,
    localAssignees,
    setLocalAssignees,
    metadata
  }), [displayData, handleFieldUpdate, localAssignees, metadata]);
}