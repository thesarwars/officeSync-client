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
  // Fetch metadata
  const { data: projectStatuses } = useGetProjectStatusesQuery({}, { skip: entityType !== "project" });
  const { data: taskStatuses } = useGetTaskStatusesQuery({}, { skip: entityType !== "task" });
  const { data: teamsData } = useGetTeamsQuery({});
  const { data: membersData } = useGetMembersQuery({});
  const { data: projectsData } = useGetAllProjectsQuery({}, { skip: entityType !== "task" });
  const { data: labelsData } = useGetTaskLabelsQuery({}, { skip: entityType !== "task" });

  const statusesData = entityType === "project" ? projectStatuses : taskStatuses;

  const {
    displayData: rawDisplayData,
    updateOptimistic,
    clearOptimistic,
  } = useOptimisticHandover<T>(entity);

  // Enrich display data
  const displayData = useMemo(() => {
    if (!rawDisplayData) return null;
    const enriched = { ...rawDisplayData } as any;

    // Create lookup maps for O(1) resolution
    const statusMap = new Map<string, any>(statusesData?.data?.map((s: any) => [String(s.id), s]));
    const teamMap = new Map<string, any>(teamsData?.data?.map((t: any) => [String(t.id), t]));
    const memberMap = new Map<string, any>(membersData?.data?.map((m: any) => [String(m.id), m]));
    
    // Flatten projects from infinite query
    let flatProjects = [];
    if (projectsData) {
       if ((projectsData as any).pages) {
         flatProjects = (projectsData as any).pages.flatMap((p: any) => Array.isArray(p) ? p : (p.data || []));
       } else {
         flatProjects = Array.isArray(projectsData) ? projectsData : (projectsData as any).data || [];
       }
    }
    const projectMap = new Map<string, any>(flatProjects.map((p: any) => [String(p.id), p]));
    
    const labelMap = new Map<string, any>(labelsData?.data?.map((l: any) => [String(l.id), l]));

    const resolve = (item: any, map: Map<string, any>) => {
      const id = item?.id || item;
      if (!id) return item;
      return map.get(String(id)) || item;
    };

    if (enriched.status) enriched.status = resolve(enriched.status, statusMap);
    if (enriched.team) enriched.team = resolve(enriched.team, teamMap);
    
    if (entityType === "project" && enriched.lead) {
      enriched.lead = resolve(enriched.lead, memberMap);
    }
    
    if (entityType === "task") {
      if (enriched.project) enriched.project = resolve(enriched.project, projectMap);
      if (Array.isArray(enriched.activeLabels)) {
        enriched.activeLabels = enriched.activeLabels.map((l: any) => resolve(l, labelMap));
      }
    }

    if (Array.isArray(enriched.assignees) && membersData?.data) {
      enriched.assignees = enriched.assignees.map((a: any) => resolve(a, memberMap));
    }

    return enriched as T;
  }, [rawDisplayData, statusesData, teamsData, membersData, projectsData, labelsData, entityType]);

  const handleFieldUpdate = useCallback(async (field: string, value: any) => {
    if (!entity) return;

    let apiField = field;
    let apiValue = value;

    // Field mapping and optimistic update
    if (field === "status") {
      apiField = entityType === "project" ? "statusId" : "statusId"; // Re-checking if statusId works for both
      const status = statusesData?.data?.find((s: any) => String(s.id) === String(value));
      if (status) updateOptimistic({ status } as any);
    } else if (field === "lead" && entityType === "project") {
      apiField = "leadId"; // Let's go back to leadId and see if it was the problem
      const lead = membersData?.data?.find((m: any) => String(m.id) === String(value));
      updateOptimistic({ lead: lead || undefined } as any);
    } else if (field === "team") {
      apiField = "teamId";
      const team = teamsData?.data?.find((t: any) => String(t.id) === String(value));
      if (team) updateOptimistic({ team } as any);
    } else if (field === "project" && entityType === "task") {
      apiField = "projectId";
      let allProjects: any[] = [];
      if (projectsData) {
         if ((projectsData as any).pages) {
             allProjects = (projectsData as any).pages.flatMap((p: any) => Array.isArray(p) ? p : (p.data || []));
         } else {
             allProjects = Array.isArray(projectsData) ? projectsData : (projectsData as any).data || [];
         }
      }
      const project = allProjects.find((p: any) => String(p.id) === String(value));
      updateOptimistic({ project: project || null } as any);
    } else if (field === "labels" && entityType === "task") {
      apiField = "labelIds"; 
      const selectedLabels = labelsData?.data?.filter((l: any) => 
        value.some((id: any) => String(id) === String(l.id))
      );
      updateOptimistic({ activeLabels: selectedLabels } as any);
    } else if (field === "label" && entityType === "task") {
      apiField = "labelIds"; 
      apiValue = value ? [value] : [];
      const label = labelsData?.data?.find((l: any) => String(l.id) === String(value));
      updateOptimistic({ activeLabels: label ? [label] : [] } as any);
    } else if (field === "priority" || field === "startDate" || field === "endDate" || field === "description" || field === "name" || field === "shortSummary" || field === "icon") {
      updateOptimistic({ [field]: value } as any);
    } else if (field === "budget") {
      apiValue = value === "" ? null : Number(value);
      updateOptimistic({ budget: apiValue } as any);
    } else if (field === "assignees") {
      // For projects, the field name in the API might be assigneeIds?
      // But CreateProjectDrawer used assignees.
      apiField = "assignees"; 
      const selectedMembers = membersData?.data?.filter((m: any) => 
        value.some((id: any) => String(id) === String(m.id))
      );
      updateOptimistic({ assignees: selectedMembers } as any);
    }

    try {
      // console.log(`[useDetailsState] Updating ${entityType} ${entity.id}: ${apiField} =`, apiValue);
      const res = await updateMutation({ id: entity.id, data: { [apiField]: apiValue } }).unwrap();
      // console.log(`[useDetailsState] Update result:`, res);
      if (!res.success) {
        toast.error(res.message || `Failed to update ${entityType}`);
        clearOptimistic();
      } else {
        // Crucial: Clear optimistic state on success to ensure we sync with actual server response
        // This handles cases where server returns success but didn't actually change the data
        clearOptimistic();
        onSuccess?.();
      }
    } catch (error: any) {
      console.error(`Failed to update ${entityType}`, error);
      const errorMessage = error?.data?.message || error?.message || `Failed to update ${entityType}`;
      toast.error(errorMessage);
      clearOptimistic();
    }
  }, [entity, entityType, statusesData, membersData, teamsData, projectsData, labelsData, updateOptimistic, updateMutation, clearOptimistic, onSuccess]);

  // Debounced member sync
  const [localAssignees, setLocalAssignees] = useState<string[]>([]);
  const debouncedAssignees = useDebounce(localAssignees, 1000);
  const isFirstRender = useRef(true);
  const lastSyncedIds = useRef("");

  useEffect(() => {
    if (entity?.assignees) {
      const assigneeIds = entity.assignees.map((a: any) => a.id);
      const serverIds = [...assigneeIds].sort().join(",");
      
      if (lastSyncedIds.current !== serverIds) {
        // Defer update to avoid cascading render 
        Promise.resolve().then(() => {
          setLocalAssignees(assigneeIds);
          lastSyncedIds.current = serverIds;
        });
      }
    }
  }, [entity?.assignees]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const debouncedIds = [...debouncedAssignees].sort().join(",");
    if (debouncedIds !== lastSyncedIds.current) {
      lastSyncedIds.current = debouncedIds;
      handleFieldUpdate("assignees", debouncedAssignees);
    }
  }, [debouncedAssignees, handleFieldUpdate]);

  const result = useMemo(() => ({
    displayData,
    handleFieldUpdate,
    localAssignees,
    setLocalAssignees,
    metadata: {
      statuses: statusesData?.data,
      teams: teamsData?.data,
      members: membersData?.data,
      projects: projectsData,
      labels: labelsData?.data
    }
  }), [displayData, handleFieldUpdate, localAssignees, statusesData, teamsData, membersData, projectsData, labelsData]);

  return result;
}
