/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";
import { addProjectToCache, updateProjectInCache, updateProjectGanttTaskInCache, updateGanttLabelEventInCache, deleteGanttLabelEventFromCache } from "../utils/RtkQueryProjectCacheUpdate";
import { RootState } from "../store";
import { Project } from "@/types/projects/Projects";

export const projectsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Project CRUD
    createProject: builder.mutation({
      query: (data) => ({
        url: "/projects",
        method: "POST",
        data,
      }),
      async onQueryStarted(_, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const newProject = result.data || result;
          if (newProject) {
            addProjectToCache(dispatch, getState() as RootState, newProject);
          }
        } catch (err) {
          console.error("createProject cache update failed", err);
        }
      },
    }),

    getAllProjects: builder.query<any, { statusId?: string; priority?: string; page?: number; limit?: number; sortBy?: string; sortOrder?: string; deletedOnly?: boolean; [key: string]: any }>({
      query: (params) => ({
        url: "/projects",
        method: "GET",
        params,
      }),
      providesTags: ["Project"],
    }),

    getProjectById: builder.query<Project, string>({
      query: (id) => ({
        url: `/projects/${id}`,
        method: "GET",
      }),
      transformResponse: (response: { data?: Project } | Project): Project =>
        (response as { data?: Project }).data || (response as Project),
      providesTags: (result, error, id) => [
    { type: "SingleProject", id }
  ],
    }),

    updateProject: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/projects/${id}`,
        method: "PATCH",
        data,
      }),
      async onQueryStarted({ id, data }, { dispatch, getState, queryFulfilled }) {
        const idStr = id.toString();
        const patchResultById = dispatch(
          projectsApi.util.updateQueryData("getProjectById", idStr, (draft) => {
            Object.assign(draft, data);
          })
        );
        
        try {
          const { data: result } = await queryFulfilled;
          const updatedProject = result.data || result;
          if (updatedProject) {
            updateProjectInCache(dispatch, getState() as RootState, updatedProject);
            
            // Also update SingleProject cache to replace optimistic ISO strings with canonical server dates
            const { updateSingleProjectInCache } = await import("../utils/RtkQueryProjectCacheUpdate");
            updateSingleProjectInCache(dispatch, idStr, updatedProject);

            // ─── SYNC LABEL CACHE ───
            // If the project update included labels, we MUST sync getActiveProjectLabels
            if (updatedProject.activeLabels) {
              dispatch(
                (baseApi as any).util.updateQueryData("getActiveProjectLabels", idStr, () => {
                  // The header expects an array of assignments: { id, label: ProjectLabel, isActive: boolean, ... }
                  // The project object just has activeLabels: ProjectLabel[].
                  // So we map the project's labels to the assignment format.
                  const newActiveLabels = updatedProject.activeLabels.map((l: any) => ({
                    id: `sync-${l.id}`, // Synthetic ID since we don't have the assignment ID here
                    projectId: idStr,
                    label: l,
                    isActive: true,
                  }));
                  
                  // Replace the entire cache with the new set of active labels
                  return newActiveLabels;
                })
              );
            }
          }
        } catch (err) {
          console.error("updateProject cache update failed", err);
          patchResultById.undo();
        }
      },
    }),

    deleteProject: builder.mutation({
      query: ({ id, deleteTasks }: { id: string | number; deleteTasks?: boolean }) => ({
        url: `/projects/${id}`,
        method: "DELETE",
        params: { deleteTasks },
      }),
      async onQueryStarted({ id, deleteTasks }, { dispatch, getState, queryFulfilled }) {
        const projectId = id.toString();
        // Retrieve project from local store state before deletion
        const { projectStore } = await import("../../components/modules/dashboard/allProjects/ProjectDataContext");
        const projectObj = projectStore.getState().allProjects.get(projectId);

        try {
          await queryFulfilled;
          const { archiveProjectInCache } = await import("../utils/RtkQueryProjectCacheUpdate");
          archiveProjectInCache(dispatch, getState() as any, projectId, projectObj, deleteTasks);
        } catch (error) {
          console.error("Delete project cache sync failed:", error);
        }
      },
    }),

    restoreProject: builder.mutation({
      query: (id: string | number) => ({
        url: `/projects/${id}/restore`,
        method: "POST",
      }),
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        // For restore, we might not have the full project object easily, 
        // but we can try to find it in the "archive" cache slices.
        try {
          const { data: result } = await queryFulfilled;
          const restoredProject = result?.data || result;
          if (restoredProject) {
            const { restoreProjectInCache } = await import("../utils/RtkQueryProjectCacheUpdate");
            restoreProjectInCache(dispatch, getState() as any, restoredProject);
          }
        } catch (error) {
          console.error("Restore project cache sync failed:", error);
        }
      },
    }),

    // Email Linking
    linkEmailToProject: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/projects/${id}/emails`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["ProjectLinkedEmail"],
    }),

    getLinkedEmails: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/emails`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["ProjectLinkedEmail"],
    }),

    unlinkEmailFromProject: builder.mutation({
      query: ({ id, conversationId }: { id: string | number; conversationId: string }) => ({
        url: `/projects/${id}/emails/${conversationId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ProjectLinkedEmail"],
    }),

    // Project Notes
    getProjectNotes: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/notes`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["ProjectNotes"],
    }),

    createProjectNote: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/projects/${id}/notes`,
        method: "POST",
        data,
      }),
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const newNote = result.data || result;
          if (newNote) {
            const { 
              addProjectNoteToCache, 
              addTimelineEventToCache, 
              addActivityLogToCache 
            } = await import("../utils/RtkQueryProjectCacheUpdate");
            
            const projectIdStr = id.toString();
            const state = getState() as RootState;

            addProjectNoteToCache(dispatch, projectIdStr, newNote);
            
            // Update Timeline
            addTimelineEventToCache(dispatch, state, projectIdStr, {
              id: `note-${newNote.id}`,
              eventType: "project.note",
              timestamp: newNote.createdAt,
              note: newNote
            });

            // Update Activity Log
            addActivityLogToCache(dispatch, state, projectIdStr, {
              id: `note-activity-${newNote.id}`,
              action: "note_added",
              entityType: "project",
              entityId: projectIdStr,
              payload: {
                preview: newNote.body,
                noteId: newNote.id
              },
              actor: newNote.author || newNote.createdBy,
              createdAt: newNote.createdAt,
              note: newNote
            });
          }
        } catch (err) {
          console.error("createProjectNote cache update failed", err);
        }
      },
    }),

    updateProjectNote: builder.mutation({
      query: ({ id, noteId, data }: { id: string | number; noteId: string | number; data: any }) => ({
        url: `/projects/${id}/notes/${noteId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["ProjectActivityLog"],
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const updatedNote = result.data || result;
          if (updatedNote) {
            const { 
              updateProjectNoteInCache, 
              updateTimelineEventInCache 
            } = await import("../utils/RtkQueryProjectCacheUpdate");
            
            const projectIdStr = id.toString();
            const state = getState() as RootState;

            updateProjectNoteInCache(dispatch, projectIdStr, updatedNote);
            
            // Update Timeline
            updateTimelineEventInCache(dispatch, state, projectIdStr, `note-${updatedNote.id}`, {
              note: updatedNote
            });
          }
        } catch (err) {
          console.error("updateProjectNote cache update failed", err);
        }
      },
    }),

    deleteProjectNote: builder.mutation({
      query: ({ id, noteId }: { id: string | number; noteId: string | number }) => ({
        url: `/projects/${id}/notes/${noteId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ProjectActivityLog"],
      async onQueryStarted({ id, noteId }, { dispatch, getState, queryFulfilled }) {
        try {
          await queryFulfilled;
          const { removeProjectNoteFromCache, removeTimelineEventFromCache } = await import("../utils/RtkQueryProjectCacheUpdate");
          const projectIdStr = id.toString();
          const state = getState() as RootState;

          removeProjectNoteFromCache(dispatch, projectIdStr, noteId.toString());
          
          // Remove from Timeline
          removeTimelineEventFromCache(dispatch, state, projectIdStr, `note-${noteId}`);
        } catch (err) {
          console.error("deleteProjectNote cache update failed", err);
        }
      },
    }),

    // Project Files
    getProjectFiles: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/files`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["ProjectFiles"],
    }),

    // uploadProjectFile: builder.mutation({
    //   query: ({ id, data }: { id: string | number; data: any }) => ({
    //     url: `/projects/${id}/files`,
    //     method: "POST",
    //     data,
    //   }),
    //   invalidatesTags: ["Project"],
    // }),

    deleteProjectFile: builder.mutation({
      query: ({ id, fileId }: { id: string | number; fileId: string | number }) => ({
        url: `/projects/${id}/files/${fileId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ProjectFiles"],
    }),

    // Project Updates
    getProjectUpdates: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/updates`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: (result, error, id) => [{ type: "ProjectUpdates" as const, id: id.toString() }],
    }),

    createProjectUpdate: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/projects/${id}/updates`,
        method: "POST",
        data,
      }),
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const newUpdate = result.data || result;
          if (newUpdate) {
            const { 
              addProjectUpdateToCache, 
              addTimelineEventToCache, 
              addActivityLogToCache 
            } = await import("../utils/RtkQueryProjectCacheUpdate");
            
            const projectIdStr = id.toString();
            const state = getState() as RootState;

            addProjectUpdateToCache(dispatch, projectIdStr, newUpdate);
            
            // Update Timeline
            addTimelineEventToCache(dispatch, state, projectIdStr, {
              id: `update-${newUpdate.id}`,
              eventType: "project.update",
              timestamp: newUpdate.createdAt,
              update: newUpdate
            });

            // Update Activity Log
            addActivityLogToCache(dispatch, state, projectIdStr, {
              id: `update-activity-${newUpdate.id}`,
              action: "update_posted",
              entityType: "project",
              entityId: projectIdStr,
              payload: {
                preview: newUpdate.body,
                updateId: newUpdate.id
              },
              actor: newUpdate.author || newUpdate.createdBy,
              createdAt: newUpdate.createdAt,
              update: newUpdate
            });
          }
        } catch (err) {
          console.error("createProjectUpdate cache update failed", err);
        }
      },
    }),

    updateProjectUpdate: builder.mutation({
      query: ({ id, updateId, data }: { id: string | number; updateId: string | number; data: any }) => ({
        url: `/projects/${id}/updates/${updateId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["ProjectActivityLog"],
      async onQueryStarted({ id }, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const updatedUpdate = result.data || result;
          if (updatedUpdate) {
            const { 
              updateProjectUpdateToCache, 
              updateTimelineEventInCache 
            } = await import("../utils/RtkQueryProjectCacheUpdate");
            
            const projectIdStr = id.toString();
            const state = getState() as RootState;

            updateProjectUpdateToCache(dispatch, projectIdStr, updatedUpdate);

            // Update Timeline
            updateTimelineEventInCache(dispatch, state, projectIdStr, `update-${updatedUpdate.id}`, {
              update: updatedUpdate
            });
          }
        } catch (err) {
          console.error("updateProjectUpdate cache update failed", err);
        }
      },
    }),

    deleteProjectUpdate: builder.mutation({
      query: ({ id, updateId }: { id: string | number; updateId: string | number }) => ({
        url: `/projects/${id}/updates/${updateId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ProjectActivityLog"],
      async onQueryStarted({ id, updateId }, { dispatch, getState, queryFulfilled }) {
        try {
          await queryFulfilled;
          const { removeProjectUpdateFromCache, removeTimelineEventFromCache } = await import("../utils/RtkQueryProjectCacheUpdate");
          const projectIdStr = id.toString();
          const state = getState() as RootState;

          removeProjectUpdateFromCache(dispatch, projectIdStr, updateId.toString());

          // Remove from Timeline
          removeTimelineEventFromCache(dispatch, state, projectIdStr, `update-${updateId}`);
        } catch (err) {
          console.error("deleteProjectUpdate cache update failed", err);
        }
      },
    }),

    // Gantt Chart
    getProjectGanttChartData: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/gantt`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project","Task"],
    }),

    updateProjectTaskDuration: builder.mutation({
      query: ({ id, taskId, data }: { id: string | number; taskId: string | number; parentId?: string | number; data: any }) => ({
        url: `/projects/${id}/gantt/tasks/${taskId}`,
        method: "PATCH",
        data,
      }),
      async onQueryStarted({ taskId, data }, { dispatch, getState, queryFulfilled }) {
        const taskIdStr = taskId.toString();

        // 1. Optimistically patch ALL Project Gantt queries (Recursive Global Scan)
        const projectPatch = updateProjectGanttTaskInCache(dispatch, getState() as any, taskIdStr, data);
        
        // 2. Optimistically patch ALL Task Gantt queries (Recursive Global Scan)
        const taskPatchRef = { undo: () => {} };
        const applyTaskGanttPatch = async () => {
          try {
            const { updateTaskGanttTaskInCache: updateTaskGlobal } = await import("../utils/RtkQueryTaskCacheUpdate");
            const patch = updateTaskGlobal(dispatch, getState() as any, taskIdStr, data);
            taskPatchRef.undo = () => patch.undo();
          } catch (e) {
            console.error("Failed to apply global task Gantt patch", e);
          }
        };
        await applyTaskGanttPatch();

        try {
          await queryFulfilled;
        } catch {
          projectPatch.undo();
          taskPatchRef.undo();
        }
      },
    }),

    // Label Events
    // getLabelEvents: builder.query({
    //   query: ({ id, labelId }: { id: string | number; labelId: string | number }) => ({
    //     url: `/projects/${id}/gantt/labels/${labelId}/events`,
    //     method: "GET",
    //   }),
    //   transformResponse: (response: any) => response.data || response,
    //   providesTags: ["Project"],
    // }),

    // createLabelEvent: builder.mutation({
    //   query: ({ id, labelId, data }: { id: string | number; labelId: string | number; data: any }) => ({
    //     url: `/projects/${id}/gantt/labels/${labelId}/events`,
    //     method: "POST",
    //     data,
    //   }),
    //   invalidatesTags: ["Project"],
    // }),

    updateProjectLabelEvent: builder.mutation({
      query: ({ id, labelId, eventId, data }: { id: string|number; labelId: string|number; eventId: string|number; data: any }) => ({
        url: `/projects/${id}/gantt/labels/${labelId}/events/${eventId}`,
        method: "PATCH",
        data,
      }),
      async onQueryStarted({ id, labelId, eventId, data }, { dispatch, queryFulfilled }) {
        const patch = updateGanttLabelEventInCache(dispatch, id.toString(), labelId.toString(), eventId.toString(), data);
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    deleteProjectLabelEvent: builder.mutation({
      query: ({ id, labelId, eventId }: { id: string|number; labelId: string|number; eventId: string|number }) => ({
        url: `/projects/${id}/gantt/labels/${labelId}/events/${eventId}`,
        method: "DELETE",
      }),
      async onQueryStarted({ id, labelId, eventId }, { dispatch, queryFulfilled }) {
        const patch = deleteGanttLabelEventFromCache(dispatch, id.toString(), labelId.toString(), eventId.toString());
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    getProjectTimeline: builder.query({
      query: ({ id, page = 1, limit = 10 }: { id: string | number; page?: number; limit?: number }) => ({
        url: `/projects/${id}/timeline`,
        method: "GET",
        params: { page, limit },
      }),
      transformResponse: (response: any) => response.data || response,
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        return `${endpointName}(${queryArgs.id})`;
      },
      merge: (currentCache, newItems, { arg }) => {
        if (arg.page === 1) {
          return newItems;
        }
        return {
          ...newItems,
          events: [...(currentCache.events || []), ...(newItems.events || [])]
        };
      },
      forceRefetch: ({ currentArg, previousArg }) => {
        return currentArg?.page !== previousArg?.page || currentArg?.id !== previousArg?.id;
      },
      providesTags: (result, error, { id }) => [{ type: "Timeline", id: typeof id === 'object' ? (id as any).id : id.toString() }],
    }),

    // Project Labels
    getActiveProjectLabels: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/labels`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["ProjectActiveLabels"],
    }),

    toggleProjectLabel: builder.mutation({
      query: ({ projectId, labelId }: { projectId: string | number; labelId: string | number }) => ({
        url: `/projects/${projectId}/labels/${labelId}/toggle`,
        method: "POST",
      }),
      invalidatesTags: ["ProjectActivityLog"],
      async onQueryStarted({ projectId, labelId }, { dispatch, getState, queryFulfilled }) {
        const projectIdStr = projectId.toString();
        const labelIdStr = labelId.toString();

        // Check current cache to know if label is currently active
        const currentCache = (getState() as any)?.api?.queries?.[`getActiveProjectLabels(${projectIdStr})`]?.data as any[];
        const isCurrentlyActive = Array.isArray(currentCache)
          ? currentCache.some((l: any) => (l.label?.id || l.id) === labelIdStr)
          : false;

        // Optimistically update the cache before server responds
        const patchResult = dispatch(
          (baseApi as any).util.updateQueryData("getActiveProjectLabels", projectIdStr, (draft: any[]) => {
            const index = draft.findIndex((l: any) => (l.label?.id || l.id) === labelIdStr);
            if (isCurrentlyActive) {
              // Toggle OFF: remove from active list
              if (index !== -1) draft.splice(index, 1);
            } else {
              // Toggle ON: add a placeholder until real data arrives
              if (index === -1) {
                draft.push({
                  id: `optimistic-${labelIdStr}`,
                  projectId: projectIdStr,
                  label: { id: labelIdStr },
                  isActive: true,
                });
              }
            }
          })
        );

        try {
          const { data: result } = await queryFulfilled;
          const updatedAssignment = result.data || result;

          if (updatedAssignment) {
            // 1. Sync getActiveProjectLabels
            dispatch(
              (baseApi as any).util.updateQueryData("getActiveProjectLabels", projectIdStr, (draft: any[]) => {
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

            // 2. Sync getProjectById (activeLabels array)
            dispatch(
                (baseApi as any).util.updateQueryData("getProjectById", projectIdStr, (draft: any) => {
                  if (draft) {
                    if (!draft.activeLabels) draft.activeLabels = [];
                    const labelToToggle = updatedAssignment.label;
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

              // 3. Sync getAllProjects (List View)
              const state = getState() as any;
              const queries = state.baseApi.queries;
              const endpointName = "getAllProjects";

              Object.keys(queries).forEach((key) => {
                if (key.startsWith(`${endpointName}(`)) {
                  const queryItem = queries[key];
                  const originalArgs = queryItem?.originalArgs as any;

                  dispatch(
                    (baseApi as any).util.updateQueryData(endpointName, originalArgs, (draft: any) => {
                      if (!draft || !draft.data) return;
                      const project = draft.data.find((p: any) => p.id === projectIdStr);
                      if (project) {
                        if (!project.activeLabels) project.activeLabels = [];
                        const labelToToggle = updatedAssignment.label;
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
          }
        } catch {
          // Revert optimistic change on failure
          patchResult.undo();
        }
      },
    }),

    getProjectActivitiesLogs: builder.query({
      query: ({
        id,
        page = 1,
        limit = 15,
        actionTypes,
        actorId,
        fromDate,
        toDate,
      }: {
        id: string | number;
        page?: number;
        limit?: number;
        actionTypes?: string[];
        actorId?: string;
        fromDate?: string;
        toDate?: string;
      }) => ({
        url: `/projects/${id}/activities`,
        method: "GET",
        params: { page, limit, actionTypes, actorId, fromDate, toDate },
      }),
      transformResponse: (response: any) => response.data || response,
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        // Only include filters that should produce a different cache
        const filters = [
          queryArgs.actionTypes?.join(','),
          queryArgs.actorId,
          queryArgs.fromDate,
          queryArgs.toDate
        ].filter(Boolean).join('|');
        return `${endpointName}(${queryArgs.id}${filters ? `-${filters}` : ''})`;
      },
      merge: (currentCache, newItems, { arg }) => {
        if (arg.page === 1) {
          return newItems;
        }
        return {
          ...newItems,
          data: [...(currentCache.data || []), ...(newItems.data || [])]
        };
      },
      forceRefetch: ({ currentArg, previousArg }) => {
        return currentArg?.page !== previousArg?.page || currentArg?.id !== previousArg?.id;
      },
      providesTags: (result, error, { id }) => [
        { type: "ProjectActivityLog", id: typeof id === 'object' ? (id as any).id : id.toString() }
      ],
    }),

  }),
});


export const {
  useCreateProjectMutation,
  useGetAllProjectsQuery,
  useGetProjectByIdQuery,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useRestoreProjectMutation,
  useLinkEmailToProjectMutation,
  useGetLinkedEmailsQuery,
  useUnlinkEmailFromProjectMutation,
  useGetProjectNotesQuery,
  useCreateProjectNoteMutation,
  useUpdateProjectNoteMutation,
  useDeleteProjectNoteMutation,
  useGetProjectFilesQuery,
  // useUploadProjectFileMutation,
  useDeleteProjectFileMutation,
  useGetProjectUpdatesQuery,
  useCreateProjectUpdateMutation,
  useUpdateProjectUpdateMutation,
  useDeleteProjectUpdateMutation,
  useGetProjectGanttChartDataQuery,
  useUpdateProjectTaskDurationMutation,
  // useGetLabelEventsQuery,
  // useCreateLabelEventMutation,
  useUpdateProjectLabelEventMutation,
  useDeleteProjectLabelEventMutation,
  useGetProjectTimelineQuery,
  useGetActiveProjectLabelsQuery,
  useToggleProjectLabelMutation,
  useGetProjectActivitiesLogsQuery,
} = projectsApi;
