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
