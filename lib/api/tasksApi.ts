/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";
import { updateTaskGanttTaskInCache, updateGanttLabelEventInCache, deleteGanttLabelEventFromCache as deleteTaskGanttLabelFromCache } from "../utils/RtkQueryTaskCacheUpdate";
import { deleteGanttLabelEventFromCache as deleteProjectGanttLabelFromCache } from "../utils/RtkQueryProjectCacheUpdate";
import { Task } from "@/types/tasks/Tasks";

export const tasksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Task CRUD
    createTask: builder.mutation({
      query: (data) => ({
        url: "/tasks",
        method: "POST",
        data,
      }),
      async onQueryStarted(data, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const newTask = result?.data || result;
          if (newTask) {
            const { addTaskToCache, addSubtaskToCache, addTaskActivityLogToCache } = await import("../utils/RtkQueryTaskCacheUpdate");
            const state = getState() as any;
            addTaskToCache(dispatch, state, newTask);

            // If this is a subtask, inject into the parent's subtask list
            const parentTaskId = newTask.parentTaskId || data.parentTaskId;
            if (parentTaskId) {
              const parentTaskIdStr = parentTaskId.toString();
              addSubtaskToCache(dispatch, parentTaskIdStr, newTask);

              // Manual activity log update for the parent task
              addTaskActivityLogToCache(dispatch, state, parentTaskIdStr, {
                id: `subtask-activity-${newTask.id}`,
                action: "subtask_created",
                entityType: "task",
                entityId: parentTaskIdStr,
                payload: {
                  subtask: {
                    id: newTask.id,
                    name: newTask.name,
                    taskIdentifier: newTask.taskIdentifier
                  }
                },
                actor: newTask.createdBy || newTask.owner,
                createdAt: newTask.createdAt,
                task: newTask
              });
            }

            // If task belongs to a project, inject into project timeline and activity log
            const projectId = newTask.projectId || newTask.project?.id || data.projectId;
            if (projectId) {
              const { addTimelineEventToCache, addActivityLogToCache } = await import("../utils/RtkQueryProjectCacheUpdate");
              const projectIdStr = projectId.toString();

              addTimelineEventToCache(dispatch, state, projectIdStr, {
                id: `task-${newTask.id}`,
                eventType: "project.task.created",
                timestamp: newTask.createdAt,
                task: newTask
              });

              addActivityLogToCache(dispatch, state, projectIdStr, {
                id: `task-activity-${newTask.id}`,
                action: "task_created",
                entityType: "project",
                entityId: projectIdStr,
                payload: {
                  task: {
                    id: newTask.id,
                    name: newTask.name,
                    taskIdentifier: newTask.taskIdentifier
                  }
                },
                actor: newTask.createdBy || newTask.owner,
                createdAt: newTask.createdAt,
                task: newTask
              });
            }
          }
        } catch (error) {
          console.error("Create task cache sync failed:", error);
        }
      },
      invalidatesTags: (result, error, data) => {
        const parentTaskId = result?.data?.parentTaskId || result?.parentTaskId || data?.parentTaskId;
        return parentTaskId ? [{ type: "TaskActivityLog", id: parentTaskId.toString() }] : [];
      }
    }),

    getAllTasks: builder.query<any, { projectId?: string; parentTaskId?: string; statusId?: string; priority?: string; sortBy?: string; sortOrder?: string; search?: string; page?: number; limit?: number; deletedOnly?: boolean; [key: string]: any }>({
      query: (params) => ({
        url: "/tasks",
        method: "GET",
        params,
      }),
       providesTags: ["Task"],
    }),

    getTaskById: builder.query<Task, string>({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: "GET",
      }),
      transformResponse: (response: { data?: Task } | Task): Task =>
        (response as { data?: Task }).data || (response as Task),
    providesTags: (result, error, id) => [
    { type: "SingleTask", id }
  ],

    }),

    updateTask: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/tasks/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "TaskActivityLog", id: id.toString() }],
      async onQueryStarted({ id, data }, { dispatch, getState, queryFulfilled }) {
        const taskId = id.toString();
        
        // Optimistic update for getTaskById
        const patchResultById = dispatch(
          tasksApi.util.updateQueryData("getTaskById", taskId, (draft) => {
            Object.assign(draft, data);
          })
        );

        try {
          const { data: result } = await queryFulfilled;
          const updatedTask = result?.data || result;
          
          if (updatedTask) {
            const { updateTaskInCache, updateSingleTaskInCache } = await import("../utils/RtkQueryTaskCacheUpdate");
            // Patch the single-task view with canonical server data
            updateSingleTaskInCache(dispatch, taskId, updatedTask);
            // Update the task list cache
            updateTaskInCache(dispatch, getState() as any, updatedTask);

            // ─── SYNC LABEL CACHING ───
            // If the task update included labels, sync getActiveTaskLabels
            if (updatedTask.activeLabels) {
              dispatch(
                (tasksApi as any).util.updateQueryData("getActiveTaskLabels", taskId, () => {
                   return updatedTask.activeLabels.map((l: any) => ({
                    id: `sync-${l.id}`,
                    taskId: taskId,
                    label: l,
                    isActive: true,
                  }));
                })
              );
            }
          }
        } catch {
          patchResultById.undo();
        }
      },
    }),

    deleteTask: builder.mutation({
      query: ({ id, deleteSubTasks }: { id: string | number; deleteSubTasks?: boolean }) => ({
        url: `/tasks/${id}`,
        method: "DELETE",
        params: { deleteSubTasks },
      }),
      invalidatesTags: ["ProjectActivityLog"],
      async onQueryStarted({ id, deleteSubTasks }, { dispatch, getState, queryFulfilled }) {
        const taskId = id.toString();
        // Retrieve task from local store state before deletion
        const { taskStore } = await import("../../components/modules/dashboard/allTasks/TaskDataContext");
        const taskObj = taskStore.getState().allTasks.get(taskId);

        try {
          await queryFulfilled;
          const { archiveTaskInCache } = await import("../utils/RtkQueryTaskCacheUpdate");
          const { removeTimelineEventFromCache } = await import("../utils/RtkQueryProjectCacheUpdate");

          archiveTaskInCache(dispatch, getState() as any, taskId, taskObj, deleteSubTasks);
          
          // Also remove from project timeline/activity feed
          removeTimelineEventFromCache(dispatch, getState() as any, null, taskId);
        } catch (error) {
          console.error("Delete task cache sync failed:", error);
        }
      },
    }),

    restoreTask: builder.mutation({
      query: (id: string | number) => ({
        url: `/tasks/${id}/restore`,
        method: "POST",
      }),
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const restoredTask = result?.data || result;
          if (restoredTask) {
            const { restoreTaskInCache } = await import("../utils/RtkQueryTaskCacheUpdate");
            restoreTaskInCache(dispatch, getState() as any, restoredTask);
          }
        } catch (error) {
          console.error("Restore task cache sync failed:", error);
        }
      },
    }),

    // Sub-tasks
    getSubTasks: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/subtasks`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: (result, error, id) => [{ type: "SubTask", id: id.toString() }],
    }),

    // Email Message Linking
    linkEmailToTask: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/tasks/${id}/messages`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["TaskLinkedEmail"],
    }),

    getLinkedMessages: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/messages`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["TaskLinkedEmail"],
    }),

    unlinkEmailFromTask: builder.mutation({
      query: ({ id, messageId }: { id: string | number; messageId: string | number }) => ({
        url: `/tasks/${id}/messages/${messageId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["TaskLinkedEmail"],
    }),

    // Task Comments
    getTaskComments: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/comments`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["TaskComment"],
    }),

    createTaskComment: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/tasks/${id}/comments`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["TaskComment"],
    }),

    updateTaskComment: builder.mutation({
      query: ({ id, commentId, data }: { id: string | number; commentId: string | number; data: any }) => ({
        url: `/tasks/${id}/comments/${commentId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["TaskComment"],
    }),

    deleteTaskComment: builder.mutation({
      query: ({ id, commentId }: { id: string | number; commentId: string | number }) => ({
        url: `/tasks/${id}/comments/${commentId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["TaskComment"],
    }),

    // Task Notes
    getTaskNotes: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/notes`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: (result, error, id) => [{ type: "TaskNotes", id: id.toString() }],
    }),

    createTaskNote: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/tasks/${id}/notes`,
        method: "POST",
        data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "TaskActivityLog", id: id.toString() }],
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const newNote = result.data || result;
          if (newNote) {
            const { addTaskNoteToCache } = await import("../utils/RtkQueryTaskCacheUpdate");
            addTaskNoteToCache(dispatch, id.toString(), newNote);
          }
        } catch (error) {
          console.error("createTaskNote cache update failed", error);
        }
      },
    }),

    updateTaskNote: builder.mutation({
      query: ({ id, noteId, data }: { id: string | number; noteId: string | number; data: any }) => ({
        url: `/tasks/${id}/notes/${noteId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "TaskActivityLog", id: id.toString() }],
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const updatedNote = result.data || result;
          if (updatedNote) {
            const { updateTaskNoteInCache } = await import("../utils/RtkQueryTaskCacheUpdate");
            updateTaskNoteInCache(dispatch, id.toString(), updatedNote);
          }
        } catch (error) {
          console.error("updateTaskNote cache update failed", error);
        }
      },
    }),

    deleteTaskNote: builder.mutation({
      query: ({ id, noteId }: { id: string | number; noteId: string | number }) => ({
        url: `/tasks/${id}/notes/${noteId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "TaskActivityLog", id: id.toString() }],
      async onQueryStarted({ id, noteId }, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          const { removeTaskNoteFromCache } = await import("../utils/RtkQueryTaskCacheUpdate");
          removeTaskNoteFromCache(dispatch, id.toString(), noteId.toString());
        } catch (error) {
          console.error("deleteTaskNote cache update failed", error);
        }
      },
    }),

    // Task Files
    getTaskFiles: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/files`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["TaskFiles"],
    }),

    // uploadTaskFile: builder.mutation({
    //   query: ({ id, data }: { id: string | number; data: any }) => ({
    //     url: `/tasks/${id}/files`,
    //     method: "POST",
    //     data,
    //   }),
    //   invalidatesTags: ["Task"],
    // }),

    deleteTaskFile: builder.mutation({
      query: ({ id, fileId }: { id: string | number; fileId: string | number }) => ({
        url: `/tasks/${id}/files/${fileId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "TaskActivityLog", id: id.toString() }],
      async onQueryStarted({ fileId }, { dispatch, getState, queryFulfilled }) {
        try {
          await queryFulfilled;
          const { removeFileFromTaskFilesCache } = await import("../utils/RtkQueryTaskCacheUpdate");
          removeFileFromTaskFilesCache(dispatch, getState() as any, fileId.toString());
        } catch (error) {
          console.error("deleteTaskFile cache sync failed:", error);
        }
      },
    }),

    // Task Labels
    getActiveTaskLabels: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/labels`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: (result, error, id) => [{ type: "TaskActiveLabels", id: id.toString() }],
    }),

    toggleTaskLabel: builder.mutation({
      query: ({ taskId, labelId }: { taskId: string | number; labelId: string | number }) => ({
        url: `/tasks/${taskId}/labels/${labelId}/toggle`,
        method: "POST",
      }),
      invalidatesTags: (result, error, { taskId }) => [{ type: "TaskActivityLog", id: taskId.toString() }],
      async onQueryStarted({ taskId }, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const assignment = result?.data || result;
          if (assignment) {
            const { toggleTaskLabelInCache } = await import("../utils/RtkQueryTaskCacheUpdate");
            toggleTaskLabelInCache(dispatch, getState() as any, taskId.toString(), assignment);
          }
        } catch (error) {
          console.error("toggleTaskLabel cache sync failed:", error);
        }
      },
    }),

    getTaskActivitiesLogs: builder.query({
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
        url: `/tasks/${id}/activities`,
        method: "GET",
        params: { page, limit, actionTypes, actorId, fromDate, toDate },
      }),
      transformResponse: (response: any) => response.data || response,
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const filters = [
          queryArgs.actionTypes?.join(','),
          queryArgs.actorId,
          queryArgs.fromDate,
          queryArgs.toDate
        ].filter(Boolean).join('|');
        return `${endpointName}(${queryArgs.id}${filters ? `-${filters}` : ''})`;
      },
      merge: (currentCache, newItems, { arg }) => {
        if (arg.page === 1) return newItems;
        return {
          ...newItems,
          data: [...(currentCache.data || []), ...(newItems.data || [])],
        };
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.page !== previousArg?.page || currentArg?.id !== previousArg?.id,
      providesTags: (result, error, { id }) => [
        { type: 'TaskActivityLog', id: typeof id === 'object' ? (id as any).id : id.toString() },
      ],
    }),




    // Gantt Chart
    getTaskGanttChartData: builder.query({
      query: (args: string | number | { id: string | number; isSubTask?: boolean }) => {
        const id = typeof args === 'object' ? args.id : args;
        const isSubTask = typeof args === 'object' ? args.isSubTask : false;
        return {
          url: `/tasks/${id}/gantt`,
          method: "GET",
          params: isSubTask ? { isSubTask: true } : undefined,
        };
      },
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Task","Project"],
    }),

    updateTaskDurationInGantt: builder.mutation({
      query: ({ id, taskId, data }: { id: string | number; taskId: string | number; data: any; parentId?: string | number }) => ({
        url: `/tasks/${id}/gantt/tasks/${taskId}`,
        method: "PATCH",
        data,
      }),
      async onQueryStarted({ taskId, data }, { dispatch, getState, queryFulfilled }) {
        const taskIdStr = taskId.toString();
        const state = getState() as any;

        // 1. Optimistically patch ALL Task Gantt queries (Recursive Global Scan)
        const taskPatch = updateTaskGanttTaskInCache(dispatch, state, taskIdStr, data);

        // 2. Optimistically patch ALL Project Gantt queries (Cross-API Recursive Global Scan)
        const projectPatchRef = { undo: () => {} };
        const applyProjectGanttPatch = async () => {
          try {
            const { updateProjectGanttTaskInCache: updateProjectGlobal } = await import("../utils/RtkQueryProjectCacheUpdate");
            const patch = updateProjectGlobal(dispatch, state, taskIdStr, data);
            projectPatchRef.undo = () => patch.undo();
          } catch (e) {
            console.error("Failed to apply cross-API project Gantt patch", e);
          }
        };
        applyProjectGanttPatch();

        try {
          await queryFulfilled;
        } catch {
          taskPatch.undo();
          projectPatchRef.undo();
        }
      },
    }),

    // Label Events
    updateTaskLabelEvent: builder.mutation({
      query: ({
        id,
        labelId,
        eventId,
        data,
      }: {
        id: string | number;
        labelId: string | number;
        eventId: string | number;
        data: any;
      }) => ({
        url: `/tasks/${id}/gantt/labels/${labelId}/events/${eventId}`,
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

    deleteTaskLabelEvent: builder.mutation({
      query: (args: {
        id: string | number;
        parentId?: string;
        labelId: string | number;
        eventId: string | number;
        rootId?: string;
        rootType?: 'project' | 'task';
      }) => ({
        url: `/tasks/${args.id}/gantt/labels/${args.labelId}/events/${args.eventId}`,
        method: "DELETE",
      }),
      async onQueryStarted({ id, parentId, rootId, rootType, labelId, eventId }, { dispatch, queryFulfilled }) {
        const patches = [];
        
        // 1. Patch the root context (Project OR Task query result - Level 0)
        if (rootId && rootId !== id.toString()) {
          if (rootType === 'project') {
            patches.push(deleteProjectGanttLabelFromCache(dispatch, rootId.toString(), labelId.toString(), eventId.toString()));
          } else {
            patches.push(deleteTaskGanttLabelFromCache(dispatch, rootId.toString(), labelId.toString(), eventId.toString()));
          }
        }

        // 2. Patch the immediate parent context (Expanded Parent query result - Level N-1)
        // This is critical for 3+ level nesting consistency
        if (parentId && parentId !== rootId && parentId !== id.toString()) {
          patches.push(deleteTaskGanttLabelFromCache(dispatch, parentId.toString(), labelId.toString(), eventId.toString()));
        }
        
        // 3. Patch the individual task's context (Task's own query result - Level N)
        patches.push(deleteTaskGanttLabelFromCache(dispatch, id.toString(), labelId.toString(), eventId.toString()));

        try {
          await queryFulfilled;
        } catch {
          patches.forEach(p => p.undo());
        }
      },
    }),
  }),
});

export const {
  useCreateTaskMutation,
  useGetAllTasksQuery,
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useRestoreTaskMutation,
  useGetSubTasksQuery,
  useLinkEmailToTaskMutation,
  useGetLinkedMessagesQuery,
  useUnlinkEmailFromTaskMutation,
  useGetTaskCommentsQuery,
  useCreateTaskCommentMutation,
  useUpdateTaskCommentMutation,
  useDeleteTaskCommentMutation,
  useGetTaskNotesQuery,
  useCreateTaskNoteMutation,
  useUpdateTaskNoteMutation,
  useDeleteTaskNoteMutation,
  useGetTaskFilesQuery,
  // useUploadTaskFileMutation,
  useDeleteTaskFileMutation,
  useGetActiveTaskLabelsQuery,
  useToggleTaskLabelMutation,
  useGetTaskActivitiesLogsQuery,
  useGetTaskGanttChartDataQuery,
  useUpdateTaskDurationInGanttMutation,
  useUpdateTaskLabelEventMutation,
  useDeleteTaskLabelEventMutation,
} = tasksApi;
