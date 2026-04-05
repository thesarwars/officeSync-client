/* eslint-disable @typescript-eslint/no-explicit-any */
import { projectsApi } from "../api/projectsApi";
import { tasksApi } from "../api/tasksApi";
import { AppDispatch, RootState } from "@/lib/store";

/**
 * Helper to check if a project matches the given query arguments.
 */
const matchesQueryFilters = (project: any, args: any) => {
  if (!args) return true;

  // 0. Deleted Status Check
  const deletedOnly = args.deletedOnly === true;
  if (project.isDeleted !== deletedOnly) return false;

  // 1. Status Check
  if (args.statusId && args.statusId !== project.status?.id) return false;

  // 2. Priority Check (Case insensitive)
  if (args.priority && args.priority !== "All") {
    if (args.priority.toLowerCase() !== project.priority?.toLowerCase()) return false;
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
 * Manually archives a project in the RTK Query cache.
 */
export const archiveProjectInCache = (
  dispatch: AppDispatch,
  state: RootState,
  projectId: string,
  project: any,
  deleteTasks?: boolean
) => {
  const updatedProject = { ...project, isDeleted: true };
  updateProjectInCache(dispatch, state, updatedProject, deleteTasks);
};

/**
 * Manually restores a project in the RTK Query cache.
 */
export const restoreProjectInCache = (
  dispatch: AppDispatch,
  state: RootState,
  restoredProject: any
) => {
  const updatedProject = { ...restoredProject, isDeleted: false };
  updateProjectInCache(dispatch, state, updatedProject);
};

/**
 * Manually updates a project in all active GEAllProjects cache entries.
 */
export const updateProjectInCache = (
  dispatch: AppDispatch,
  state: RootState,
  updatedProject: any,
  deleteTasks?: boolean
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
              // ─── Data Update ───
              // Merge only top level properties into the existing object
              Object.assign(draft.data[index], updatedProject);
            } else {
              // ─── Data Removal (No longer matches filter) ───
              draft.data.splice(index, 1);
              if (typeof draft.totalItems === "number") {
                draft.totalItems = Math.max(0, draft.totalItems - 1);
              }
              if (draft.meta && typeof draft.meta.totalCount === "number") {
                draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
              }
            }
          } else if (stillMatches && originalArgs.page === 1) {
            // New match for this query slice
            const exists = draft.data.some((p: any) => p.id === updatedProject.id);
            if (!exists) {
              draft.data.unshift(updatedProject);
              if (typeof draft.totalItems === "number") draft.totalItems += 1;
              if (draft.meta && typeof draft.meta.totalCount === "number") {
                draft.meta.totalCount += 1;
              }
            }
          }
        })
      );
    }
  });

  // ─── Cascading Task Handling ───
  if (deleteTasks && updatedProject.isDeleted) {
    const taskQueries = (state as any).baseApi.queries;
    const taskEndpointName = "getAllTasks";

    Object.keys(taskQueries).forEach((key) => {
      if (key.startsWith(`${taskEndpointName}(`)) {
        const queryItem = taskQueries[key];
        const originalArgs = queryItem?.originalArgs as any;

        dispatch(
          tasksApi.util.updateQueryData(taskEndpointName, originalArgs, (draft: any) => {
            const items = Array.isArray(draft) ? draft : draft?.data || [];
            if (!items) return;

            // Find and remove tasks belonging to this project
            for (let i = items.length - 1; i >= 0; i--) {
              const item = items[i];
              const projectMatch = item.project?.id === updatedProject.id || item.projectId === updatedProject.id;
              
              if (projectMatch) {
                items.splice(i, 1);

                // Update metadata if not in pure array mode
                if (!Array.isArray(draft)) {
                  if (typeof draft.totalItems === "number") {
                    draft.totalItems = Math.max(0, draft.totalItems - 1);
                  }
                  if (draft.meta && typeof draft.meta.totalCount === "number") {
                    draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
                  }
                }
              }
            }
          })
        );
      }
    });
  }
};

/**
 * Manually updates a single project in the getProjectById cache entry.
 */
export const updateSingleProjectInCache = (
  dispatch: AppDispatch,
  projectId: string,
  updatedData: any
) => {
  // console.log('Attempting manual update for SingleProject ID:', projectId);
  dispatch(
    projectsApi.util.updateQueryData("getProjectById", projectId.toString(), (draft) => {
      if (draft) {
        // console.log('Draft found for getProjectById. Current data:', JSON.parse(JSON.stringify(draft)));
        // console.log('Applying updates:', updatedData);
        Object.assign(draft, updatedData);
        // console.log('Updated draft:', JSON.parse(JSON.stringify(draft)));
      } else {
        // console.log('NO DRAFT FOUND for getProjectById for ID:', projectId);
        console.log('This means the project is not in the RTK Query cache for this specific key.');
      }
    })
  );
};

/**
 * Manually adds a member to a project's assignees in the cache.
 */
export const addMemberToProjectInCache = (
  dispatch: AppDispatch,
  projectId: string,
  userId: string
) => {
  dispatch(
    projectsApi.util.updateQueryData("getProjectById", projectId.toString(), (draft) => {
      if (draft) {
        if (!draft.assignees) draft.assignees = [];
        const isAlreadyAdded = draft.assignees.some((a: any) => (a?.id || a) === userId);
        if (!isAlreadyAdded) {
          draft.assignees.push(userId as any);
        }
      }
    })
  );
};

/**
 * Manually removes a member from a project's assignees in the cache.
 */
export const removeMemberFromProjectInCache = (
  dispatch: AppDispatch,
  projectId: string,
  userId: string
) => {
  dispatch(
    projectsApi.util.updateQueryData("getProjectById", projectId.toString(), (draft) => {
      if (draft && draft.assignees) {
        draft.assignees = draft.assignees.filter((a: any) => (a.id || a) !== userId);
      }
    })
  );
};

/**
 * Manually adds a timeline event to the project timeline cache.
 */
export const addTimelineEventToCache = (
  dispatch: AppDispatch,
  state: RootState,
  projectId: string,
  event: any
) => {
  const endpointName = "getProjectTimeline";
  const queries = state.baseApi.queries;

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      if (String(originalArgs?.id) === String(projectId)) {
        dispatch(
          projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            if (!draft || !draft.events) return;
            const events = draft.events;

            // Robust check for existing event
            const exists = events.some((e: any) => 
               e.id === event.id || 
               (e.eventType === event.eventType && e.note?.id && e.note?.id === event.note?.id) ||
               (e.eventType === event.eventType && e.update?.id && e.update?.id === event.update?.id)
            );

            if (!exists) {
              draft.events.unshift(event);
              if (draft.meta && typeof draft.meta.totalCount === "number") {
                draft.meta.totalCount += 1;
              }
            }
          })
        );
      }
    }
  });
};

/**
 * Manually updates a timeline event in the project timeline cache.
 */
export const updateTimelineEventInCache = (
  dispatch: AppDispatch,
  state: RootState,
  projectId: string,
  entityId: string, // Can be prefixed ID or raw UUID
  updatedData: any
) => {
  const endpointName = "getProjectTimeline";
  const queries = state.baseApi.queries;

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      if (String(originalArgs?.id) === String(projectId)) {
        dispatch(
          projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            if (!draft || !draft.events) return;
            const index = draft.events.findIndex((e: any) => {
                // Robust matching for both prefixed and non-prefixed IDs
                const matchesId = e.id === entityId;
                const matchesNote = e.note?.id && (e.note?.id === entityId || `note-${e.note?.id}` === entityId);
                const matchesUpdate = e.update?.id && (e.update?.id === entityId || `update-${e.update?.id}` === entityId);
                return matchesId || matchesNote || matchesUpdate;
            });
            if (index !== -1) {
              // Merge updated data (e.g., the note object or update object inside the event)
              Object.assign(draft.events[index], updatedData);
            }
          })
        );
      }
    }
  });
};

/**
 * Manually removes a timeline event from the project timeline cache.
 */
export const removeTimelineEventFromCache = (
  dispatch: AppDispatch,
  state: RootState,
  projectId: string | null, // If null, search all timelines
  eventIdOrEntityId: string
) => {
  const endpointName = "getProjectTimeline";
  const queries = (state as any).baseApi.queries;

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      // If projectId is provided, only search that project's timelines
      if (!projectId || String(originalArgs?.id) === String(projectId)) {
        dispatch(
          projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
            if (!draft || !draft.events) return;
            const index = draft.events.findIndex((e: any) => {
                // Robust matching: raw ID, or entity-specific ID (note-, update-, task-)
                const matchesId = e.id === eventIdOrEntityId;
                const matchesNote = e.note?.id && (e.note?.id === eventIdOrEntityId || `note-${e.note?.id}` === eventIdOrEntityId);
                const matchesUpdate = e.update?.id && (e.update?.id === eventIdOrEntityId || `update-${e.update?.id}` === eventIdOrEntityId);
                const matchesTask = e.task?.id && (e.task?.id === eventIdOrEntityId || `task-${e.task?.id}` === eventIdOrEntityId);
                
                return matchesId || matchesNote || matchesUpdate || matchesTask;
            });

            if (index !== -1) {
              draft.events.splice(index, 1);
              if (draft.meta && typeof draft.meta.totalCount === "number") {
                draft.meta.totalCount = Math.max(0, draft.meta.totalCount - 1);
              }
            }
          })
        );
      }
    }
  });
};

/**
 * Project Notes Management
 */
export const addProjectNoteToCache = (dispatch: AppDispatch, projectId: string, note: any) => {
  dispatch(
    projectsApi.util.updateQueryData("getProjectNotes", projectId.toString(), (draft: any) => {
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

export const updateProjectNoteInCache = (dispatch: AppDispatch, projectId: string, note: any) => {
  dispatch(
    projectsApi.util.updateQueryData("getProjectNotes", projectId.toString(), (draft: any) => {
      const notes = Array.isArray(draft) ? draft : draft?.data || [];
      const index = notes.findIndex((n: any) => n.id === note.id);
      if (index !== -1) {
        Object.assign(notes[index], note);
      }
    })
  );
};

export const removeProjectNoteFromCache = (dispatch: AppDispatch, projectId: string, noteId: string) => {
  dispatch(
    projectsApi.util.updateQueryData("getProjectNotes", projectId.toString(), (draft: any) => {
      const notes = Array.isArray(draft) ? draft : draft?.data || [];
      const index = notes.findIndex((n: any) => n.id === noteId);
      if (index !== -1) {
        notes.splice(index, 1);
      }
    })
  );
};

/**
 * Project Updates Management
 */
export const addProjectUpdateToCache = (dispatch: AppDispatch, projectId: string, update: any) => {
  dispatch(
    projectsApi.util.updateQueryData("getProjectUpdates", projectId.toString(), (draft: any) => {
      const updates = Array.isArray(draft) ? draft : draft?.data || [];
      const exists = updates.some((u: any) => u.id === update.id);
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.unshift(update);
        } else if (draft?.data) {
          draft.data.unshift(update);
        }
      }
    })
  );
};

export const updateProjectUpdateToCache = (dispatch: AppDispatch, projectId: string, update: any) => {
  dispatch(
    projectsApi.util.updateQueryData("getProjectUpdates", projectId.toString(), (draft: any) => {
      const updates = Array.isArray(draft) ? draft : draft?.data || [];
      const index = updates.findIndex((u: any) => u.id === update.id);
      if (index !== -1) {
        Object.assign(updates[index], update);
      }
    })
  );
};

export const removeProjectUpdateFromCache = (dispatch: AppDispatch, projectId: string, updateId: string) => {
  dispatch(
    projectsApi.util.updateQueryData("getProjectUpdates", projectId.toString(), (draft: any) => {
      const updates = Array.isArray(draft) ? draft : draft?.data || [];
      const index = updates.findIndex((u: any) => u.id === updateId);
      if (index !== -1) {
        updates.splice(index, 1);
      }
    })
  );
};

/**
 * Manually adds an uploaded file to a project update in the cache.
 */
export const addFileToProjectUpdateInCache = (
  dispatch: AppDispatch,
  state: RootState,
  projectId: string,
  updateId: string,
  file: any
) => {
  const projectIdStr = projectId.toString();

  // 1. Update getProjectUpdates Cache
  dispatch(
    projectsApi.util.updateQueryData("getProjectUpdates", projectIdStr, (draft: any) => {
      const updates = Array.isArray(draft) ? draft : draft?.data || [];
      const index = updates.findIndex((u: any) => u.id === updateId);
      if (index !== -1) {
        if (!updates[index].files) updates[index].files = [];
        const exists = updates[index].files.some((f: any) => f.id === file.id);
        if (!exists) {
          updates[index].files.push(file);
        }
      }
    })
  );

  // 2. Update getProjectTimeline Cache
  const timelineEndpoint = "getProjectTimeline";
  const queries = (state as any).baseApi.queries;

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${timelineEndpoint}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      if (String(originalArgs?.id) === projectIdStr) {
        dispatch(
          projectsApi.util.updateQueryData(timelineEndpoint, originalArgs, (draft: any) => {
            if (!draft || !draft.events) return;
            const index = draft.events.findIndex((e: any) => 
               e.eventType === "project.update" && e.update?.id === updateId
            );
            if (index !== -1) {
              if (!draft.events[index].update.files) draft.events[index].update.files = [];
              const exists = draft.events[index].update.files.some((f: any) => f.id === file.id);
              if (!exists) {
                draft.events[index].update.files.push(file);
              }
            }
          })
        );
      }
    }
  });
};

/**
 * Manually removes a file from a project update in the cache.
 */
export const removeFileFromProjectUpdateInCache = (
  dispatch: AppDispatch,
  state: RootState,
  projectId: string,
  updateId: string,
  fileId: string
) => {
  const projectIdStr = projectId.toString();

  // 1. Update getProjectUpdates Cache
  dispatch(
    projectsApi.util.updateQueryData("getProjectUpdates", projectIdStr, (draft: any) => {
      const updates = Array.isArray(draft) ? draft : draft?.data || [];
      const index = updates.findIndex((u: any) => u.id === updateId);
      if (index !== -1 && updates[index].files) {
        updates[index].files = updates[index].files.filter((f: any) => f.id !== fileId);
      }
    })
  );

  // 2. Update getProjectTimeline Cache
  const timelineEndpoint = "getProjectTimeline";
  const queries = (state as any).baseApi.queries;

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${timelineEndpoint}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      if (String(originalArgs?.id) === projectIdStr) {
        dispatch(
          projectsApi.util.updateQueryData(timelineEndpoint, originalArgs, (draft: any) => {
            if (!draft || !draft.events) return;
            const index = draft.events.findIndex((e: any) => 
               e.eventType === "project.update" && e.update?.id === updateId
            );
            if (index !== -1 && draft.events[index].update.files) {
              draft.events[index].update.files = draft.events[index].update.files.filter(
                (f: any) => f.id !== fileId
              );
            }
          })
        );
      }
    }
  });
};

/**
 * Project Labels Management
 */
export const updateToggleProjectLabelInCache = (dispatch: AppDispatch, state: RootState, projectId: string, updatedAssignment: any) => {
  const projectIdStr = projectId.toString();

  // 1. Update getActiveProjectLabels Query Cache
  dispatch(
    projectsApi.util.updateQueryData("getActiveProjectLabels", projectIdStr, (draft: any) => {
      const labels = Array.isArray(draft) ? draft : draft?.data || [];
      
      const labelId = updatedAssignment.label?.id;
      const index = labels.findIndex((l: any) => (l.label?.id || l.id) === labelId);

      if (updatedAssignment.isActive) {
        // Toggle ON: Add to active list if not already there
        if (index === -1) {
          if (Array.isArray(draft)) {
            draft.push(updatedAssignment);
          } else if (draft?.data) {
            draft.data.push(updatedAssignment);
          }
        } else {
            // Update existing assignment (e.g., if actor changed)
            labels[index] = updatedAssignment;
        }
      } else {
        // Toggle OFF: Remove from active list
        if (index !== -1) {
            labels.splice(index, 1);
        }
      }
    })
  );

  // 2. Update activeLabels on the Project Object itself (UI consistency)
  const labelToToggle = updatedAssignment.label;
  if (!labelToToggle) return;

  // Sync getProjectById
  dispatch(
    projectsApi.util.updateQueryData("getProjectById", projectIdStr, (draft: any) => {
      if (draft) {
        if (!draft.activeLabels) draft.activeLabels = [];
        const index = draft.activeLabels.findIndex((l: any) => (l.id || l.label?.id) === labelToToggle.id);
        
        if (updatedAssignment.isActive) {
          if (index === -1) {
            draft.activeLabels.push({
                ...labelToToggle,
                activeFrom: updatedAssignment.activeFrom
            });
          }
        } else {
          if (index !== -1) {
            draft.activeLabels.splice(index, 1);
          }
        }
      }
    })
  );

  // Sync getAllProjects (List View)
  const endpointName = "getAllProjects";
  const queries = state.baseApi.queries;

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          if (!draft || !draft.data) return;
          const project = draft.data.find((p: any) => p.id === projectIdStr);
          if (project) {
            if (!project.activeLabels) project.activeLabels = [];
            const index = project.activeLabels.findIndex((l: any) => (l.id || l.label?.id) === labelToToggle.id);
            
            if (updatedAssignment.isActive) {
              if (index === -1) {
                project.activeLabels.push({
                    ...labelToToggle,
                    activeFrom: updatedAssignment.activeFrom
                });
              }
            } else {
              if (index !== -1) {
                project.activeLabels.splice(index, 1);
              }
            }
          }
        })
      );
    }
  });
};

/**
 * Manually adds an activity log entry to the project activities logs cache.
 */
export const addActivityLogToCache = (
  dispatch: AppDispatch,
  state: RootState,
  projectId: string,
  activity: any
) => {
  const endpointName = "getProjectActivitiesLogs";
  const queries = (state as any).baseApi.queries;

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      if (String(originalArgs?.id) === String(projectId)) {
        dispatch(
          projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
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
 * Manually adds an uploaded file to the project files cache.
 */
export const addFileToProjectFilesCache = (
  dispatch: AppDispatch,
  projectId: string,
  file: any
) => {
  dispatch(
    projectsApi.util.updateQueryData("getProjectFiles", projectId.toString(), (draft: any) => {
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
 * Manually removes a file from all active getProjectFiles cache entries.
 */
export const removeFileFromProjectFilesCache = (
  dispatch: AppDispatch,
  state: RootState,
  fileId: string
) => {
  const queries = (state as any).baseApi.queries;
  const endpointName = "getProjectFiles";

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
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
 * Synchronizes project labels in cache from a list of label IDs (e.g., from socket).
 */
export const syncProjectLabelsInCache = (
  dispatch: AppDispatch,
  state: RootState,
  projectId: string,
  labelIds: string[]
) => {
  const projectIdStr = projectId.toString();

  // 1. Update getActiveProjectLabels Query Cache
  dispatch(
    projectsApi.util.updateQueryData("getActiveProjectLabels", projectIdStr, () => {
      // Create synthetic assignments from IDs
      return labelIds.map((id) => ({
        id: `socket-sync-${id}`,
        projectId: projectIdStr,
        label: { id },
        isActive: true,
      }));
    })
  );

  // 2. Update activeLabels on getProjectById
  dispatch(
    projectsApi.util.updateQueryData("getProjectById", projectIdStr, (draft: any) => {
      if (draft) {
        draft.activeLabels = labelIds.map((id) => ({ id }));
      }
    })
  );

  // 3. Update activeLabels on getAllProjects
  const endpointName = "getAllProjects";
  const queries = (state as any).baseApi.queries;

  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${endpointName}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs as any;

      dispatch(
        projectsApi.util.updateQueryData(endpointName, originalArgs, (draft: any) => {
          if (!draft || !draft.data) return;
          const project = draft.data.find((p: any) => p.id === projectIdStr);
          if (project) {
            project.activeLabels = labelIds.map((id) => ({ id }));
          }
        })
      );
    }
  });
};

/**
 * Updates a task's startTime/endTime inside the getProjectGanttChartData cache.
 * Used by updateProjectTaskDuration to avoid a full refetch.
 */
export const updateProjectGanttTaskInCache = (
  dispatch: AppDispatch,
  state: RootState,
  taskId: string,
  data: { startTime: string; endTime: string }
) => {
  const taskIdStr = taskId.toString();
  const queries = (state as any).baseApi.queries;
  const ganttEndpoint = "getProjectGanttChartData";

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

  // Scan and update ALL active getProjectGanttChartData queries
  const patches: any[] = [];
  Object.keys(queries).forEach((key) => {
    if (key.startsWith(`${ganttEndpoint}(`)) {
      const queryItem = queries[key];
      const originalArgs = queryItem?.originalArgs;
      
      const patch = dispatch(
        projectsApi.util.updateQueryData(ganttEndpoint, originalArgs as any, (draft: any) => {
          if (!draft) return;
          
          processNode(draft);
          // Also check nested project data if root is a wrapper
          if (draft.project) processNode(draft.project);
        })
      );
      patches.push(patch);
    }
  });

  return {
    undo: () => patches.forEach(p => p.undo())
  };
};

/**
 * Updates a label event's activeFrom/activeTo inside the getProjectGanttChartData cache.
 * Used by updateProjectLabelEvent to avoid a full refetch.
 */
export const updateGanttLabelEventInCache = (
  dispatch: AppDispatch,
  projectId: string,
  labelId: string,
  eventId: string,
  data: { activeFrom: string; activeTo: string }
) => {
  return dispatch(
    projectsApi.util.updateQueryData("getProjectGanttChartData", projectId.toString(), (draft: any) => {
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

      // 1. Check top-level labels (project labels)
      if (updateInLabels(draft.labels)) return;

      // 2. Check nested labels (task labels)
      if (draft.tasks) {
        for (const task of draft.tasks) {
          if (updateInLabels(task.labels)) return;
        }
      }
    })
  );
};

/**
 * Removes a label event from the getProjectGanttChartData cache.
 * Used by deleteProjectLabelEvent to avoid a full refetch.
 */
export const deleteGanttLabelEventFromCache = (
  dispatch: AppDispatch,
  projectId: string,
  labelId: string,
  eventId: string
) => {
  return dispatch(
    projectsApi.util.updateQueryData("getProjectGanttChartData", projectId.toString(), (draft: any) => {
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
      // Also check nested project data if root is a wrapper
      if (draft.project && processNode(draft.project)) return;
    })
  );
};
