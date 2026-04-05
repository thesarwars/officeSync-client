/* eslint-disable @typescript-eslint/no-explicit-any */
import { tasksApi } from "../api/tasksApi";
import { AppDispatch, RootState } from "@/lib/store";

/**
 * Helper to check if a task matches the given query arguments.
 */
export const matchesTaskQueryFilters = (task: any, args: any) => {
  if (!args) return true;

  // 0. Deleted Status Check
  const deletedOnly = args.deletedOnly === true;
  if (task.isDeleted !== deletedOnly) return false;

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
 * Manually archives a task in the RTK Query cache.
 */
export const archiveTaskInCache = (
  dispatch: AppDispatch,
  state: RootState,
  taskId: string,
  task: any,
  deleteSubTasks?: boolean
) => {
  const updatedTask = { ...task, isDeleted: true };
  updateTaskInCache(dispatch, state, updatedTask, deleteSubTasks);
};

/**
 * Manually restores a task in the RTK Query cache.
 */
export const restoreTaskInCache = (
  dispatch: AppDispatch,
  state: RootState,
  restoredTask: any
) => {
  const updatedTask = { ...restoredTask, isDeleted: false };
  updateTaskInCache(dispatch, state, updatedTask);
};

/**
 * Manually updates a task in all active getAllTasks cache entries.
 */
export const updateTaskInCache = (
  dispatch: AppDispatch,
  state: RootState,
  updatedTask: any,
  deleteSubTasks?: boolean
) => {
  const queries = state.baseApi.queries;
  const listEndpoint = "getAllTasks";
  const subtaskEndpoint = "getSubTasks";
  const singleEndpoint = "getTaskById";

  Object.keys(queries).forEach((key) => {
    // ─── 1. Handle Global Task Lists (getAllTasks) ───
    if (key.startsWith(`${listEndpoint}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        tasksApi.util.updateQueryData(listEndpoint, originalArgs, (draft: any) => {
          const items = Array.isArray(draft) ? draft : (draft?.data || []);
          const index = items.findIndex((t: any) => t.id === updatedTask.id);
          const stillMatches = matchesTaskQueryFilters(updatedTask, originalArgs);

          if (index !== -1) {
            if (stillMatches) {
              Object.assign(items[index], updatedTask);
            } else {
              items.splice(index, 1);
              if (!Array.isArray(draft)) {
                if (typeof draft.totalItems === 'number') draft.totalItems = Math.max(0, draft.totalItems - 1);
                if (draft.meta && typeof draft.meta.totalCount === 'number') {
                  draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
                }
              }
            }
          } else if (stillMatches && originalArgs.page === 1) {
            if (Array.isArray(draft)) {
              draft.unshift(updatedTask);
            } else if (draft.data) {
              draft.data.unshift(updatedTask);
              if (typeof draft.totalItems === 'number') draft.totalItems += 1;
              if (draft.meta && typeof draft.meta.totalCount === 'number') draft.meta.totalCount += 1;
            }
          }

          // Cascading Subtask removal from global list
          if (deleteSubTasks && updatedTask.isDeleted) {
            for (let i = items.length - 1; i >= 0; i--) {
              const item = items[i];
              if (item.parentTask?.id === updatedTask.id) {
                items.splice(i, 1);
                if (!Array.isArray(draft)) {
                  if (typeof draft.totalItems === 'number') draft.totalItems = Math.max(0, draft.totalItems - 1);
                  if (draft.meta && typeof draft.meta.totalCount === 'number') {
                    draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
                  }
                }
              }
            }
          }
        })
      );
    }

    // ─── 2. Handle Subtask Lists (getSubTasks) ───
    if (key.startsWith(`${subtaskEndpoint}(`)) {
      const queryItem = queries[key];
      const parentTaskIdArg = String(queryItem?.originalArgs);

      dispatch(
        tasksApi.util.updateQueryData(subtaskEndpoint, parentTaskIdArg, (draft: any) => {
          const items = Array.isArray(draft) ? draft : (draft?.data || []);
          
          // Case A: This IS the subtask list for the deleted parent
          if (parentTaskIdArg === String(updatedTask.id) && updatedTask.isDeleted && deleteSubTasks) {
            if (Array.isArray(draft)) {
                draft.length = 0; // Clear all
            } else if (draft?.data) {
                draft.data = [];
                if (typeof draft.totalItems === 'number') draft.totalItems = 0;
            }
            return;
          }

          // Case B: This is a subtask list for some other parent, but it might contain 
          // the updated task itself (updatedTask was a subtask that got deleted)
          const index = items.findIndex((t: any) => String(t.id) === String(updatedTask.id));
          if (index !== -1) {
            if (updatedTask.isDeleted) {
                items.splice(index, 1);
            } else {
                Object.assign(items[index], updatedTask);
            }
          }

          // Case C: Cascading sub-subtask removal
          if (deleteSubTasks && updatedTask.isDeleted) {
            for (let i = items.length - 1; i >= 0; i--) {
              if (items[i].parentTask?.id === updatedTask.id) {
                items.splice(i, 1);
              }
            }
          }
        })
      );
    }

    // ─── 3. Handle Single Task View (getTaskById) ───
    if (key.startsWith(`${singleEndpoint}(`)) {
        const queryItem = queries[key];
        const taskIdArg = String(queryItem?.originalArgs);

        if (taskIdArg === String(updatedTask.id)) {
            dispatch(
                tasksApi.util.updateQueryData(singleEndpoint, taskIdArg, (draft: any) => {
                    if (draft) Object.assign(draft, updatedTask);
                })
            );
        }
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

/**
 * Append a new subtask to the getSubTasks(parentTaskId) cache.
 */
export const addSubtaskToCache = (
  dispatch: AppDispatch,
  parentTaskId: string,
  subtask: any
) => {
  dispatch(
    tasksApi.util.updateQueryData("getSubTasks", parentTaskId.toString(), (draft: any) => {
      const items = Array.isArray(draft) ? draft : draft?.data || [];
      const exists = items.some((t: any) => t.id === subtask.id);
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.push(subtask);
        } else if (draft?.data) {
          draft.data.push(subtask);
        }
      }
    })
  );
};

/**
 * Patch getTaskById with the server-canonical response (replacing optimistic ISO strings, etc.)
 */
export const updateSingleTaskInCache = (
  dispatch: AppDispatch,
  taskId: string,
  updatedTask: any
) => {
  dispatch(
    tasksApi.util.updateQueryData("getTaskById", taskId.toString(), (draft: any) => {
      if (draft) {
        Object.assign(draft, updatedTask);
      }
    })
  );
};

/**
 * Optimistic-then-sync label toggle for getActiveTaskLabels + activeLabels on getTaskById and getAllTasks.
 */
export const toggleTaskLabelInCache = (
  dispatch: AppDispatch,
  state: RootState,
  taskId: string,
  updatedAssignment: any
) => {
  const taskIdStr = taskId.toString();
  const labelToToggle = updatedAssignment.label;

  // 1. Sync getActiveTaskLabels
  dispatch(
    tasksApi.util.updateQueryData("getActiveTaskLabels", taskIdStr, (draft: any[]) => {
      const serverLabelId = updatedAssignment.label?.id;
      const index = draft.findIndex((l: any) => (l.label?.id || l.id) === serverLabelId);
      if (updatedAssignment.isActive) {
        if (index === -1) {
          draft.push(updatedAssignment);
        } else {
          draft[index] = updatedAssignment;
        }
      } else {
        if (index !== -1) draft.splice(index, 1);
      }
    })
  );

  // 2. Sync getTaskById (activeLabels array)
  dispatch(
    tasksApi.util.updateQueryData("getTaskById", taskIdStr, (draft: any) => {
      if (draft) {
        if (!draft.activeLabels) draft.activeLabels = [];
        const index = draft.activeLabels.findIndex((l: any) => (l.id || l.label?.id) === labelToToggle.id);
        if (updatedAssignment.isActive) {
          if (index === -1) {
            draft.activeLabels.push({ ...labelToToggle, activeFrom: updatedAssignment.activeFrom });
          }
        } else {
          if (index !== -1) draft.activeLabels.splice(index, 1);
        }
      }
    })
  );

  // 3. Sync getAllTasks (list view)
  const endpointName = "getAllTasks";
  const queries = (state as any).baseApi.queries;
  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;
      dispatch(
        tasksApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          const items = Array.isArray(draft) ? draft : (draft?.data || []);
          const task = items.find((t: any) => t.id === taskIdStr);
          if (task) {
            if (!task.activeLabels) task.activeLabels = [];
            const index = task.activeLabels.findIndex((l: any) => (l.id || l.label?.id) === labelToToggle.id);
            if (updatedAssignment.isActive) {
              if (index === -1) task.activeLabels.push({ ...labelToToggle, activeFrom: updatedAssignment.activeFrom });
            } else {
              if (index !== -1) task.activeLabels.splice(index, 1);
            }
          }
        })
      );
    }
  });
};

/**
 * Sync task label caches from a list of label IDs (e.g., received via socket event).
 */
export const syncTaskLabelsInCache = (
  dispatch: AppDispatch,
  state: RootState,
  taskId: string,
  labelIds: string[]
) => {
  const taskIdStr = taskId.toString();

  // 1. Update getActiveTaskLabels
  dispatch(
    tasksApi.util.updateQueryData("getActiveTaskLabels", taskIdStr, () => {
      return labelIds.map((id) => ({
        id: `socket-sync-${id}`,
        taskId: taskIdStr,
        label: { id },
        isActive: true,
      }));
    })
  );

  // 2. Update activeLabels on getTaskById
  dispatch(
    tasksApi.util.updateQueryData("getTaskById", taskIdStr, (draft: any) => {
      if (draft) {
        draft.activeLabels = labelIds.map((id) => ({ id }));
      }
    })
  );

  // 3. Update activeLabels in getAllTasks
  const endpointName = "getAllTasks";
  const queries = (state as any).baseApi.queries;
  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;
      dispatch(
        tasksApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          const items = Array.isArray(draft) ? draft : (draft?.data || []);
          const task = items.find((t: any) => t.id === taskIdStr);
          if (task) {
            task.activeLabels = labelIds.map((id) => ({ id }));
          }
        })
      );
    }
  });
};

/**
 * Manually adds an activity log entry to the task activities logs cache.
 */
export const addTaskActivityLogToCache = (
  dispatch: AppDispatch,
  state: RootState,
  taskId: string,
  activity: any
) => {
  const endpointName = "getTaskActivitiesLogs";
  const queries = (state as any).baseApi.queries;

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      if (String(originalArgs?.id) === String(taskId)) {
        dispatch(
          tasksApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            const activities = Array.isArray(draft) ? draft : draft?.data || [];
            if (!activities) return;
            
            const exists = activities.some((a: any) => a.id === activity.id);
            if (!exists) {
              if (Array.isArray(draft)) {
                draft.unshift(activity);
              } else if (draft?.data) {
                draft.data.unshift(activity);
              }

              if (draft.meta && typeof draft.meta.total === "number") {
                draft.meta.total += 1;
              }
            }
          })
        );
      }
    }
  });
};

/**
 * Updates a subtask's startTime/endTime inside the getTaskGanttChartData cache.
 * Used by updateTaskDurationInGantt to avoid a full refetch.
 */
export const updateTaskGanttTaskInCache = (
  dispatch: AppDispatch,
  state: RootState,
  taskId: string,
  data: { startTime: string; endTime: string }
) => {
  const taskIdStr = taskId.toString();
  const queries = (state as any).baseApi.queries;
  const ganttEndpoint = "getTaskGanttChartData";
  const ganttPatches: any[] = [];

  // Recursive helper to find and update task dates in any node
  const processNode = (node: any): boolean => {
    if (!node) return false;
    let found = false;

    // Check this node (Task or Project)
    const nodeId = node.id?.toString() || node.taskId?.toString();
    if (nodeId === taskIdStr) {
      if ("startTime" in node) node.startTime = data.startTime;
      if ("endTime" in node) node.endTime = data.endTime;
      if ("startDate" in node) node.startDate = data.startTime;
      if ("endDate" in node) node.endDate = data.endTime;
      found = true;
    }

    // Recurse into children (can be 'tasks' or 'subTasks')
    const children = node.tasks || node.subTasks || [];
    for (const child of children) {
      if (processNode(child)) found = true;
    }

    return found;
  };

  // 1. Scan and update ALL active getTaskGanttChartData queries
  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${ganttEndpoint}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs;
      
      // KEY-AWARE PATCHING: Correctly extract ID from string, number, or object arguments
      const argId = typeof originalArgs === 'object' ? (originalArgs as any)?.id : originalArgs;
      const isTargetBucket = String(argId) === taskIdStr;

      const patch = dispatch(
        tasksApi.util.updateQueryData(ganttEndpoint, originalArgs as any, (draft: any) => {
          if (!draft) return;

          if (isTargetBucket) {
            // Force patch the root bucket and all possible wrappers (task, data)
            [draft, draft.task, draft.data].forEach(node => {
              if (!node) return;
              if ("startTime" in node) node.startTime = data.startTime;
              if ("endTime" in node) node.endTime = data.endTime;
              if ("startDate" in node) node.startDate = data.startTime;
              if ("endDate" in node) node.endDate = data.endTime;
            });
          }

          // Also perform recursive scan for any nested instances of this task
          processNode(draft);
          if (draft.task) processNode(draft.task);
          if (draft.data) processNode(draft.data);
        })
      );
      ganttPatches.push(patch);
    }
  });

  // 2. Update all getAllTasks queries (global list view)
  // This prevents the "rollback" effect when selection changes.
  const endpointName = "getAllTasks";
  const listPatches: any[] = [];

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;
      const patch = dispatch(
        tasksApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          const items = Array.isArray(draft) ? draft : (draft?.data || []);
          const task = items.find((t: any) => t.id === taskIdStr);
          if (task) {
            // Apply updates to both naming conventions to be safe
            task.startDate = data.startTime;
            task.endDate = data.endTime;
            task.startTime = data.startTime;
            task.endTime = data.endTime;
          }
        })
      );
      listPatches.push(patch);
    }
  });

  // 3. Update getTaskById query (single task view)
  const singleTaskPatch = dispatch(
    tasksApi.util.updateQueryData("getTaskById", taskIdStr, (draft: any) => {
      if (draft) {
        draft.startDate = data.startTime;
        draft.endDate = data.endTime;
        draft.startTime = data.startTime;
        draft.endTime = data.endTime;
      }
    })
  );

  // Return a combined undo function
  return {
    undo: () => {
      ganttPatches.forEach(p => p.undo());
      singleTaskPatch.undo();
      listPatches.forEach(p => p.undo());
    }
  };
};

/**
 * Updates a label event's activeFrom/activeTo inside the getTaskGanttChartData cache.
 * Used by updateTaskLabelEvent to avoid a full refetch.
 */
export const updateGanttLabelEventInCache = (
  dispatch: AppDispatch,
  taskRootId: string,
  labelId: string,
  eventId: string,
  data: { activeFrom: string; activeTo: string }
) => {
  return dispatch(
    tasksApi.util.updateQueryData("getTaskGanttChartData", taskRootId.toString(), (draft: any) => {
      if (!draft) return;

      // helper to update event in a labels array
      const updateInLabels = (labels: any[]) => {
        if (!labels) return false;
        const label = labels.find((l: any) => l.labelId === labelId.toString());
        if (!label || !label.events) return false;
        const event = label.events.find((e: any) => e.eventId === eventId.toString());
        if (event) {
          event.activeFrom = data.activeFrom;
          event.activeTo = data.activeTo;
          return true;
        }
        return false;
      };

      // 1. Check top-level labels (parent task labels)
      if (updateInLabels(draft.labels)) return;

      // 2. Check nested labels in tasks/subTasks
      const items = draft.tasks || draft.subTasks || [];
      for (const item of items) {
        if (updateInLabels(item.labels)) return;
      }
    })
  );
};

/**
 * Removes a label event from the getTaskGanttChartData cache.
 * Used by deleteTaskLabelEvent to avoid a full refetch.
 */
export const deleteGanttLabelEventFromCache = (
  dispatch: AppDispatch,
  taskRootId: string,
  labelId: string,
  eventId: string
) => {
  return dispatch(
    tasksApi.util.updateQueryData("getTaskGanttChartData", taskRootId.toString(), (draft: any) => {
      if (!draft) return;

      // helper to delete event from a labels array
      const deleteInLabels = (labels: any[]) => {
        if (!labels) return false;
        const label = labels.find((l: any) => l.labelId === labelId.toString());
        if (label && label.events) {
          const initialLen = label.events.length;
          label.events = label.events.filter((e: any) => e.eventId !== eventId.toString());
          return label.events.length !== initialLen;
        }
        return false;
      };

      // Recursive helper to find and delete label event in any node (Project/Task/Subtask)
      const processNode = (node: any): boolean => {
        if (!node) return false;
        // Check labels on this node
        if (node.labels && deleteInLabels(node.labels)) return true;
        
        // Recurse into children (can be 'tasks' or 'subTasks')
        const children = node.tasks || node.subTasks || [];
        for (const child of children) {
          if (processNode(child)) return true;
        }
        return false;
      };

      // Start search from root
      if (processNode(draft)) return;
      // Also check nested task data if root is a wrapper
      if (draft.task && processNode(draft.task)) return;
    })
  );
};
