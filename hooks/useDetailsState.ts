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
import { formatToISOWithCurrentTime } from "@/lib/utils/dateUtils";
import { useTaskActions } from "@/components/modules/dashboard/allTasks/TaskDataContext";
import { useProjectActions } from "@/components/modules/dashboard/allProjects/ProjectDataContext";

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
   const { data: labelsData } = useGetTaskLabelsQuery({}, { skip: entityType !== "task" });
  const { triggerRefresh: triggerTaskRefresh } = useTaskActions();
  const { triggerRefresh: triggerProjectRefresh } = useProjectActions();

    const statusesData = entityType === "project" ? projectStatuses : taskStatuses;
  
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

  // --- Previous State Trackers (for render-phase sync & loop prevention) ---
  const [prevProjectsResponse, setPrevProjectsResponse] = useState<any>(null);
  const [prevProjectPage, setPrevProjectPage] = useState(1);
  const [prevServerIds, setPrevServerIds] = useState<string | null>(null);
  const [lastSentIds, setLastSentIds] = useState<string | null>(null);

  // --- Assignee Sync Control ---
  const [localAssignees, setLocalAssignees] = useState<string[]>([]);
  const lastSyncedIdsRef = useRef<string | null>(null); 
  const lastSentIdsRef = useRef<string | null>(null);

  // --- In-Flight State Tracking ---
  const [pendingFields, setPendingFields] = useState<Set<string>>(new Set());

  // --- Render-Phase Synchronization ---
  // We synchronize state during render to avoid useEffect-induced cascading renders.
  // React will automatically restart the render with the updated state before paint.

  if (projectsResponse !== prevProjectsResponse || projectPage !== prevProjectPage) {
    setPrevProjectsResponse(projectsResponse);
    setPrevProjectPage(projectPage);

    if (projectsResponse) {
      const newItems = Array.isArray(projectsResponse.data) ? projectsResponse.data : 
                       (Array.isArray(projectsResponse) ? projectsResponse : []);
      
      setHasMoreProjects(newItems.length >= 20);
      setAccumulatedProjects(prev => {
        if (projectPage === 1) return newItems;
        const existingIds = new Set(prev.map(p => p.id));
        const filteredNew = newItems.filter((p: any) => !existingIds.has(p.id));
        return [...prev, ...filteredNew];
      });
    }
  }

  const handleProjectSearch = useCallback((query: string) => {
    setProjectSearch((prevQuery) => {
      // Only reset accumulated projects if the query is actually changing
      // Don't clear when going from empty to empty (dropdown close/reopen)
      if (prevQuery !== query) {
        setProjectPage(1);
        setAccumulatedProjects([]);
      }
      return query;
    });
  }, []);

  const handleLoadMoreProjects = useCallback(() => {
    if (hasMoreProjects && !isProjectsFetching) {
      setProjectPage(prev => prev + 1);
    }
  }, [hasMoreProjects, isProjectsFetching]);

 
 

  const {
    displayData: rawDisplayData,
    updateOptimistic,
    clearOptimistic,
  } = useOptimisticHandover<T>(entity);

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
    if (!entity?.id) return;

    // Mark field as pending
    setPendingFields(prev => new Set(prev).add(field));

    let apiField = field;
    let apiValue = value;

    // Field Mapping & Optimistic Updates
    if (field === "status") {
      apiField = "statusId";
      const statusObj = statusesData?.data?.find((s: any) => String(s.id) === String(value));
      if (statusObj) updateOptimistic({ status: statusObj } as any);
    } else if (field === "project") {
      apiField = "projectId";
      const projectObj = accumulatedProjects.find((p: any) => String(p.id) === String(value));
      if (projectObj) updateOptimistic({ project: projectObj } as any);
    } else if (field === "team") {
      apiField = "teamId";
      const teamObj = teamsData?.data?.find((t: any) => String(t.id) === String(value));
      if (teamObj) updateOptimistic({ team: teamObj } as any);
    } else if (field === "labels" || field === "label") {
      apiField = "labelIds";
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
      // Sanitize IDs: remove undefined/null/empty strings
      const sanitizedIds = Array.isArray(value) 
        ? value.filter(id => id && typeof id === 'string' && id.trim() !== '')
        : [];
      
      apiValue = sanitizedIds;
      
      // Update localAssignees immediately for instant UI feedback
      setLocalAssignees(sanitizedIds);
      
      const selectedMembers = membersData?.data?.filter((m: any) => 
        sanitizedIds.some((id: any) => String(id) === String(m.id))
      );
      updateOptimistic({ assignees: selectedMembers } as any);
      
      // Update our guards to prevent loopback
      const idStr = [...sanitizedIds].sort().join(",");
      setLastSentIds(idStr);
      lastSyncedIdsRef.current = idStr;
      lastSentIdsRef.current = idStr;
    } else if (field === "startDate" || field === "endDate") {
      apiValue = formatToISOWithCurrentTime(value);
      updateOptimistic({ [field]: apiValue } as any);
    } else {
      updateOptimistic({ [field]: value } as any);
    }

    try {
      // console.log("apiField", apiField);
      // console.log("apiValue", apiValue);
      const res = await updateMutation({ id: entity.id, data: { [apiField]: apiValue } }).unwrap();
      if (!res.success) {
        toast.error(res.message || "Update failed");
        clearOptimistic();
      } else {
        onSuccess?.();
        
        // Trigger refreshes based on entity type
        if (entityType === "project") {
          triggerProjectRefresh();
        } else {
          triggerTaskRefresh();
        }
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Error updating field");
      clearOptimistic();
    } finally {
      // Clear pending state
      setPendingFields(prev => {
        const next = new Set(prev);
        next.delete(field);
        return next;
      });
    }
  }, [entity, statusesData, membersData, teamsData, accumulatedProjects, labelsData, updateOptimistic, updateMutation, clearOptimistic, onSuccess, entityType, triggerProjectRefresh, triggerTaskRefresh]);



  // --- Assignee Synchronization ---

  // 1. Sync Server -> Local (Adjusting state during render)
  // IMPORTANT: Skip sync if assignees update is in-flight to preserve optimistic update
  if (entity && !pendingFields.has('assignees')) {
    const currentServerIds = (entity.assignees || []).map((a: any) => String(a.id)).sort().join(",");
    
    // Update local state whenever server state changes
    // prevServerIds prevents redundant updates on same data
    if (currentServerIds !== prevServerIds) {
      setPrevServerIds(currentServerIds);
      setLocalAssignees((entity.assignees || []).map((a: any) => String(a.id)));
    }
  }

  // Sync Refs for stable closures in handleFieldUpdate
  useEffect(() => { lastSyncedIdsRef.current = prevServerIds; }, [prevServerIds]);
  useEffect(() => { lastSentIdsRef.current = lastSentIds; }, [lastSentIds]);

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
}), [accumulatedProjects, hasMoreProjects, isProjectsFetching, handleProjectSearch, handleLoadMoreProjects, projectSearch]);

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
    metadata,
    pendingFields
  }), [displayData, handleFieldUpdate, localAssignees, metadata, pendingFields]);
}