/* eslint-disable @typescript-eslint/no-explicit-any */
import { settingsApi } from "../api/settingsApi";
import { AppDispatch } from "@/lib/store";

/**
 * Manually adds a new label to the RTK Query cache (Task or Project).
 */
export const addLabelToCache = (
  dispatch: AppDispatch, 
  type: "task" | "project", 
  newLabel: any
) => {
  const queryName = type === "task" ? "getTaskLabels" : "getProjectLabels";
  
  dispatch(
    settingsApi.util.updateQueryData(queryName as any, undefined, (draft: any) => {
      // Handle both cases: unwrapped data (array) or full response object
      const labels = draft?.data || draft || [];
      const exists = Array.isArray(labels) ? labels.some((l: any) => l.id === newLabel.id) : false;
      
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.unshift(newLabel);
        } else if (draft?.data) {
          draft.data.unshift(newLabel);
        }
      }
    })
  );
};

/**
 * Manually updates a label in the RTK Query cache (Task or Project).
 */
export const updateLabelInCache = (
  dispatch: AppDispatch, 
  type: "task" | "project", 
  updatedLabel: any
) => {
  const queryName = type === "task" ? "getTaskLabels" : "getProjectLabels";
  
  dispatch(
    settingsApi.util.updateQueryData(queryName as any, undefined, (draft: any) => {
      const labels = draft?.data || draft || [];
      if (Array.isArray(labels)) {
        const index = labels.findIndex((l: any) => l.id === updatedLabel.id);
        if (index !== -1) {
          Object.assign(labels[index], updatedLabel);
        }
      }
    })
  );
};

/**
 * Manually removes a label from the RTK Query cache (Task or Project).
 */
export const removeLabelFromCache = (
  dispatch: AppDispatch, 
  type: "task" | "project", 
  labelId: string | number
) => {
  const queryName = type === "task" ? "getTaskLabels" : "getProjectLabels";
  
  dispatch(
    settingsApi.util.updateQueryData(queryName as any, undefined, (draft: any) => {
      const labels = draft?.data || draft || [];
      if (Array.isArray(labels)) {
        const index = labels.findIndex((l: any) => l.id === labelId);
        if (index !== -1) {
          labels.splice(index, 1);
        }
      }
    })
  );
};
/**
 * Manually adds a new status to the RTK Query cache (Task or Project).
 */
export const addStatusToCache = (
  dispatch: AppDispatch, 
  type: "task" | "project", 
  newStatus: any
) => {
  const queryName = type === "task" ? "getTaskStatuses" : "getProjectStatuses";
  
  dispatch(
    settingsApi.util.updateQueryData(queryName as any, undefined, (draft: any) => {
      const statuses = draft?.data || draft || [];
      const exists = Array.isArray(statuses) ? statuses.some((s: any) => s.id === newStatus.id) : false;
      
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.push(newStatus);
          draft.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        } else if (draft?.data) {
          draft.data.push(newStatus);
          draft.data.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        }
      }
    })
  );
};

/**
 * Manually updates a status in the RTK Query cache (Task or Project).
 */
export const updateStatusInCache = (
  dispatch: AppDispatch, 
  type: "task" | "project", 
  updatedStatus: any
) => {
  const queryName = type === "task" ? "getTaskStatuses" : "getProjectStatuses";
  
  dispatch(
    settingsApi.util.updateQueryData(queryName as any, undefined, (draft: any) => {
      const statuses = draft?.data || draft || [];
      if (Array.isArray(statuses)) {
        const index = statuses.findIndex((s: any) => s.id === updatedStatus.id);
        if (index !== -1) {
          Object.assign(statuses[index], updatedStatus);
          // Sort by order if available
          statuses.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        }
      }
    })
  );
};

/**
 * Manually removes a status from the RTK Query cache (Task or Project).
 */
export const removeStatusFromCache = (
  dispatch: AppDispatch, 
  type: "task" | "project", 
  statusId: string | number
) => {
  const queryName = type === "task" ? "getTaskStatuses" : "getProjectStatuses";
  
  dispatch(
    settingsApi.util.updateQueryData(queryName as any, undefined, (draft: any) => {
      const statuses = draft?.data || draft || [];
      if (Array.isArray(statuses)) {
        const index = statuses.findIndex((s: any) => s.id === statusId);
        if (index !== -1) {
          statuses.splice(index, 1);
        }
      }
    })
  );
};

/**
 * Manually adds a new project update type to the RTK Query cache.
 */
export const addUpdateTypeToCache = (
  dispatch: AppDispatch, 
  newType: any
) => {
  dispatch(
    settingsApi.util.updateQueryData("getProjectUpdateTypes" as any, undefined, (draft: any) => {
      const types = draft?.data || draft || [];
      const exists = Array.isArray(types) ? types.some((t: any) => t.id === newType.id) : false;
      
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.push(newType);
          draft.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        } else if (draft?.data) {
          draft.data.push(newType);
          draft.data.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        }
      }
    })
  );
};

/**
 * Manually updates a project update type in the RTK Query cache.
 */
export const updateUpdateTypeInCache = (
  dispatch: AppDispatch, 
  updatedType: any
) => {
  dispatch(
    settingsApi.util.updateQueryData("getProjectUpdateTypes" as any, undefined, (draft: any) => {
      const types = draft?.data || draft || [];
      if (Array.isArray(types)) {
        const index = types.findIndex((t: any) => t.id === updatedType.id);
        if (index !== -1) {
          Object.assign(types[index], updatedType);
          // Sort by order if available
          types.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        }
      }
    })
  );
};

/**
 * Manually removes a project update type from the RTK Query cache.
 */
export const removeUpdateTypeFromCache = (
  dispatch: AppDispatch, 
  typeId: string | number
) => {
  dispatch(
    settingsApi.util.updateQueryData("getProjectUpdateTypes" as any, undefined, (draft: any) => {
      const types = draft?.data || draft || [];
      if (Array.isArray(types)) {
        const index = types.findIndex((t: any) => t.id === typeId);
        if (index !== -1) {
          types.splice(index, 1);
        }
      }
    })
  );
};
