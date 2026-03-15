/* eslint-disable @typescript-eslint/no-explicit-any */
import { tasksApi } from "../api/tasksApi";
import { AppDispatch, RootState } from "@/lib/store";

/**
 * Helper to check if a task matches the given query arguments.
 */
export const matchesTaskQueryFilters = (task: any, args: any) => {
  if (!args) return true;

  // 1. Project Check
  if (args.projectId && args.projectId !== task.project?.id && args.projectId !== task.projectId) return false;

  // 2. Status Check
  if (args.statusId && args.statusId !== task.status?.id && args.statusId !== task.statusId) return false;

  // 3. Priority Check (Case insensitive)
  if (args.priority && args.priority !== "All") {
    const taskPriority = task.priority || "";
    if (args.priority.toLowerCase() !== taskPriority.toLowerCase()) return false;
  }

  // 4. Search Check
  if (args.search && args.search.trim() !== "") {
    const searchTerm = args.search.toLowerCase();
    const taskName = (task.name || "").toLowerCase();
    const taskDesc = (task.description || "").toLowerCase();
    if (!taskName.includes(searchTerm) && !taskDesc.includes(searchTerm)) return false;
  }

  // 5. "My View" Check
  if (args.isMyView === true) {
    // Check if user is an assignee or creator
    // Note: In a real app, we'd need the current user's ID here.
    // For now, we assume if it's in a 'My View' bucket, it belongs there.
    // If we have access to local storage/state for user ID, we should use it.
  }

  return true;
};

/**
 * Manually adds a new task to the RTK Query cache.
 * We only prepend to Page 1 entries to avoid redundancy and maintain scroll position.
 */
export const addTaskToCache = (
  dispatch: AppDispatch,
  state: RootState,
  newTask: any
) => {
  const queries = state.baseApi.queries;
  const endpointName = "getAllTasks";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      // Only add to Page 1.
      if (originalArgs?.page === 1 && matchesTaskQueryFilters(newTask, originalArgs)) {
        dispatch(
          tasksApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            const data = Array.isArray(draft) ? draft : (draft?.data || []);
            const exists = data.some((t: any) => t.id === newTask.id);
            
            if (!exists) {
              if (Array.isArray(draft)) {
                draft.unshift(newTask);
              } else if (draft?.data) {
                draft.data.unshift(newTask);
                if (typeof draft.totalItems === 'number') draft.totalItems += 1;
                if (draft.meta && typeof draft.meta.totalCount === 'number') draft.meta.totalCount += 1;
              }
            }
          })
        );
      }
    }
  });
};

/**
 * Manually removes a task from all active getAllTasks cache entries.
 */
export const removeTaskFromCache = (
  dispatch: AppDispatch,
  state: RootState,
  taskId: string,
  task: any // Passed for filter matching even if not on current page
) => {
  const queries = (state as any).baseApi.queries;
  const endpointName = "getAllTasks";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        tasksApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            const items = Array.isArray(draft) ? draft : (draft?.data || []);
            const index = items.findIndex((t: any) => t.id === taskId);
            const taskObj = task || null;

            // ─── Metadata Update (Global Decrement) ───
            // Even if the task isn't in THIS page's data, if it matches the filters,
            // we must decrement the total count so infinite scroll isn't stalled.
            if (taskObj && matchesTaskQueryFilters(taskObj, originalArgs)) {
                if (!Array.isArray(draft)) {
                    if (typeof draft.totalItems === 'number') draft.totalItems = Math.max(0, draft.totalItems - 1);
                    if (draft.meta && typeof draft.meta.totalCount === 'number') {
                        draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
                    }
                }
            }

            // ─── Data Update ───
            if (index !== -1) {
                if (Array.isArray(draft)) {
                    draft.splice(index, 1);
                } else if (draft.data) {
                    draft.data.splice(index, 1);
                    // Fallback decrement if taskObj wasn't provided but found in data
                    if (!taskObj) {
                        if (typeof draft.totalItems === 'number') draft.totalItems = Math.max(0, draft.totalItems - 1);
                        if (draft.meta && typeof draft.meta.totalCount === 'number') {
                            draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
                        }
                    }
                }
            }
        })
      );
    }
  });
};

/**
 * Manually updates a task in all active getAllTasks cache entries.
 */
export const updateTaskInCache = (
  dispatch: AppDispatch,
  state: RootState,
  updatedTask: any
) => {
  const queries = state.baseApi.queries;
  const endpointName = "getAllTasks";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        tasksApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          const items = Array.isArray(draft) ? draft : (draft?.data || []);
          const index = items.findIndex((t: any) => t.id === updatedTask.id);
          const stillMatches = matchesTaskQueryFilters(updatedTask, originalArgs);

          if (index !== -1) {
            if (stillMatches) {
              Object.assign(items[index], updatedTask);
            } else {
              // No longer matches filters, remove it
              items.splice(index, 1);
              if (!Array.isArray(draft)) {
                if (typeof draft.totalItems === 'number') draft.totalItems = Math.max(0, draft.totalItems - 1);
                if (draft.meta && typeof draft.meta.totalCount === 'number') {
                  draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
                }
              }
            }
          } else if (stillMatches && originalArgs.page === 1) {
            // New match, add to Page 1
            if (Array.isArray(draft)) {
                draft.unshift(updatedTask);
            } else if (draft.data) {
                draft.data.unshift(updatedTask);
                if (typeof draft.totalItems === 'number') draft.totalItems += 1;
                if (draft.meta && typeof draft.meta.totalCount === 'number') draft.meta.totalCount += 1;
            }
          }
        })
      );
    }
  });
};

/**
 * Manually adds an uploaded file to the task files cache.
 */
export const addFileToTaskFilesCache = (
  dispatch: AppDispatch,
  taskId: string,
  file: any
) => {
  dispatch(
    tasksApi.util.updateQueryData("getTaskFiles", taskId.toString(), (draft: any) => {
      const files = Array.isArray(draft) ? draft : draft?.data || [];
      const exists = files.some((f: any) => f.id === file.id);
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.unshift(file);
        } else if (draft?.data) {
          draft.data.unshift(file);
        }
      }
    })
  );
};

/**
 * Manually removes a file from all active getTaskFiles cache entries.
 */
export const removeFileFromTaskFilesCache = (
  dispatch: AppDispatch,
  state: RootState,
  fileId: string
) => {
  const queries = (state as any).baseApi.queries;
  const endpointName = "getTaskFiles";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        tasksApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          const files = Array.isArray(draft) ? draft : draft?.data || [];
          const index = files.findIndex((f: any) => f.id === fileId);
          if (index !== -1) {
            if (Array.isArray(draft)) {
              draft.splice(index, 1);
            } else if (draft?.data) {
              draft.data.splice(index, 1);
            }
          }
        })
      );
    }
  });
};

/**
 * Manually removes a task note from the cache.
 */
export const removeTaskNoteFromCache = (dispatch: AppDispatch, taskId: string, noteId: string) => {
  dispatch(
    tasksApi.util.updateQueryData("getTaskNotes", taskId.toString(), (draft: any) => {
      const notes = Array.isArray(draft) ? draft : draft?.data || [];
      const index = notes.findIndex((n: any) => n.id === noteId);
      if (index !== -1) {
        notes.splice(index, 1);
      }
    })
  );
};

/**
 * Manually adds a task note to the cache.
 */
export const addTaskNoteToCache = (dispatch: AppDispatch, taskId: string, note: any) => {
  dispatch(
    tasksApi.util.updateQueryData("getTaskNotes", taskId.toString(), (draft: any) => {
      const notes = Array.isArray(draft) ? draft : draft?.data || [];
      const exists = notes.some((n: any) => n.id === note.id);
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.unshift(note);
        } else if (draft?.data) {
          draft.data.unshift(note);
        }
      }
    })
  );
};

/**
 * Manually updates a task note in the cache.
 */
export const updateTaskNoteInCache = (dispatch: AppDispatch, taskId: string, note: any) => {
  dispatch(
    tasksApi.util.updateQueryData("getTaskNotes", taskId.toString(), (draft: any) => {
      const notes = Array.isArray(draft) ? draft : draft?.data || [];
      const index = notes.findIndex((n: any) => n.id === note.id);
      if (index !== -1) {
        Object.assign(notes[index], note);
      }
    })
  );
};
