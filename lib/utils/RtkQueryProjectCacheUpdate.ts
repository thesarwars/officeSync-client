/* eslint-disable @typescript-eslint/no-explicit-any */
import { projectsApi } from "../api/projectsApi";
import { AppDispatch, RootState } from "@/lib/store";

/**
 * Helper to check if a project matches the given query arguments.
 */
const matchesQueryFilters = (project: any, args: any) => {
  if (!args) return true;

  // 1. Status Check
  if (args.statusId && args.statusId !== project.status?.id) return false;

  // 2. Priority Check (Case insensitive)
  if (args.priority && args.priority !== "All") {
    if (args.priority.toLowerCase() !== project.priority?.toLowerCase()) return false;
  }

  // 3. "My View" Check
  if (args.isMyView === true && (!project.isOwner && !project.isMember && !project.createdBy)) {
     // If explicitly restricted to 'My View', but no ownership info, fallback or return false.
     // In many apps, project.createdBy.id === currentUserId is the real check.
     // Since we don't have currentUserId here, we assume it matches if it was already in a 'My View' bucket.
  }

  return true;
};

/**
 * Manually adds a new project to the RTK Query cache.
 * We only prepend to Page 1 entries to avoid redundancy and maintain scroll position.
 */
export const addProjectToCache = (
  dispatch: AppDispatch,
  state: RootState,
  newProject: any
) => {
  const queries = state.baseApi.queries;
  const endpointName = "getAllProjects";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      // Only add to Page 1. If user is on Page 2+, the new item either shifts data 
      // or will be seen when they scroll back up/refresh.
      if (originalArgs?.page === 1 && matchesQueryFilters(newProject, originalArgs)) {
        dispatch(
          projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            if (!draft || !draft.data) return;
            
            const exists = draft.data.some((p: any) => p.id === newProject.id);
            if (!exists) {
              draft.data.unshift(newProject);
              if (typeof draft.totalItems === 'number') draft.totalItems += 1;
              if (draft.meta && typeof draft.meta.totalCount === 'number') draft.meta.totalCount += 1;
            }
          })
        );
      }
    }
  });
};

/**
 * Manually removes a project from all active GEAllProjects cache entries.
 */
export const removeProjectFromCache = (
  dispatch: AppDispatch,
  state: RootState, // We need state for queries, but project for filters
  projectId: string,
  project: any 
) => {
  const queries = (state as any).baseApi.queries;
  const endpointName = "getAllProjects";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          if (!draft || !draft.data) return;
          
          const index = draft.data.findIndex((p: any) => p.id === projectId);
          const projectObj = project || null;

          // ─── Metadata Update ───
          // We MUST decrement totalItems if the project matches the filters of this query,
          // even if it's not on the current page. This maintains infinite scroll integrity.
          if (projectObj && matchesQueryFilters(projectObj, originalArgs)) {
            if (typeof draft.totalItems === 'number') {
              draft.totalItems = Math.max(0, draft.totalItems - 1);
            }
            if (draft.meta && typeof draft.meta.totalCount === 'number') {
              draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
            }
          }

          // ─── Data Update ───
          if (index !== -1) {
            draft.data.splice(index, 1);
            // If we found it in data, we already decremented totalItems above if projectObj existed.
            // If projectObj didn't exist for some reason, we fallback to decrementing here if found.
            if (!projectObj) {
               if (typeof draft.totalItems === 'number') draft.totalItems = Math.max(0, draft.totalItems - 1);
               if (draft.meta && typeof draft.meta.totalCount === 'number') draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
            }
          }
        })
      );
    }
  });
};

/**
 * Manually updates a project in all active getAllProjects cache entries.
 */
export const updateProjectInCache = (
  dispatch: AppDispatch,
  state: RootState,
  updatedProject: any
) => {
  const queries = state.baseApi.queries;
  const endpointName = "getAllProjects";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          if (!draft || !draft.data) return;
          
          const index = draft.data.findIndex((p: any) => p.id === updatedProject.id);
          const stillMatches = matchesQueryFilters(updatedProject, originalArgs);

          if (index !== -1) {
            if (stillMatches) {
              Object.assign(draft.data[index], updatedProject);
            } else {
              // No longer matches filters, remove it
              draft.data.splice(index, 1);
              if (typeof draft.totalItems === 'number') draft.totalItems = Math.max(0, draft.totalItems - 1);
              if (draft.meta && typeof draft.meta.totalCount === 'number') {
                draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
              }
            }
          } else if (stillMatches && originalArgs.page === 1) {
            // New match, add to Page 1
            draft.data.unshift(updatedProject);
            if (typeof draft.totalItems === 'number') draft.totalItems += 1;
            if (draft.meta && typeof draft.meta.totalCount === 'number') draft.meta.totalCount += 1;
          }
        })
      );
    }
  });
};
