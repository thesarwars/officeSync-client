/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

export const tasksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Task CRUD
    createTask: builder.mutation({
      query: (data) => ({
        url: "/tasks",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Timeline"],
      async onQueryStarted(_, { dispatch, getState, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const newTask = result?.data || result;
          if (newTask) {
            const { addTaskToCache } = await import("../utils/RtkQueryTaskCacheUpdate");
            addTaskToCache(dispatch, getState() as any, newTask);
          }
        } catch (error) {
          console.error("Create task cache sync failed:", error);
        }
      },
    }),

    getAllTasks: builder.query<any, { projectId?: string; statusId?: string; priority?: string; sortBy?: string; sortOrder?: string; search?: string; page?: number; limit?: number; [key: string]: any }>({
      query: (params) => ({
        url: "/tasks",
        method: "GET",
        params,
      }),
       providesTags: ["Task"],
    }),

    getTaskById: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Task"],
    }),

    updateTask: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/tasks/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Timeline"],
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
            const { updateTaskInCache } = await import("../utils/RtkQueryTaskCacheUpdate");
            updateTaskInCache(dispatch, getState() as any, updatedTask);
          }
        } catch {
          patchResultById.undo();
        }
      },
    }),

    deleteTask: builder.mutation({
      query: (id: string | number) => ({
        url: `/tasks/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Timeline"],
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        const taskId = id.toString();
        // Retrieve task from local store state before deletion
        const { taskStore } = await import("../../components/modules/dashboard/allTasks/TaskDataContext");
        const taskObj = taskStore.getState().allTasks.get(taskId);

        try {
          await queryFulfilled;
          const { removeTaskFromCache } = await import("../utils/RtkQueryTaskCacheUpdate");
          removeTaskFromCache(dispatch, getState() as any, taskId, taskObj);
        } catch (error) {
          console.error("Delete task cache sync failed:", error);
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
      providesTags: ["Task"],
    }),

    // Email Message Linking
    linkEmailToTask: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/tasks/${id}/messages`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Task"],
    }),

    getLinkedMessages: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/messages`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Task"],
    }),

    unlinkEmailFromTask: builder.mutation({
      query: ({ id, messageId }: { id: string | number; messageId: string | number }) => ({
        url: `/tasks/${id}/messages/${messageId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Task"],
    }),

    // Task Comments
    getTaskComments: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/comments`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Task"],
    }),

    createTaskComment: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/tasks/${id}/comments`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Task"],
    }),

    updateTaskComment: builder.mutation({
      query: ({ id, commentId, data }: { id: string | number; commentId: string | number; data: any }) => ({
        url: `/tasks/${id}/comments/${commentId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Task"],
    }),

    deleteTaskComment: builder.mutation({
      query: ({ id, commentId }: { id: string | number; commentId: string | number }) => ({
        url: `/tasks/${id}/comments/${commentId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Task"],
    }),

    // Task Notes
    getTaskNotes: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/notes`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Task"],
    }),

    createTaskNote: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/tasks/${id}/notes`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Task", "Timeline"],
    }),

    updateTaskNote: builder.mutation({
      query: ({ id, noteId, data }: { id: string | number; noteId: string | number; data: any }) => ({
        url: `/tasks/${id}/notes/${noteId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Task", "Timeline"],
    }),

    deleteTaskNote: builder.mutation({
      query: ({ id, noteId }: { id: string | number; noteId: string | number }) => ({
        url: `/tasks/${id}/notes/${noteId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Task", "Timeline"],
    }),

    // Task Files
    getTaskFiles: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/files`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Task"],
    }),

    uploadTaskFile: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/tasks/${id}/files`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Task"],
    }),

    deleteTaskFile: builder.mutation({
      query: ({ id, fileId }: { id: string | number; fileId: string | number }) => ({
        url: `/tasks/${id}/files/${fileId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Task"],
    }),

    // Task Labels
    getActiveTaskLabels: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/labels`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Task"],
    }),

    toggleTaskLabel: builder.mutation({
      query: ({ taskId, labelId }: { taskId: string | number; labelId: string | number }) => ({
        url: `/tasks/${taskId}/labels/${labelId}/toggle`,
        method: "POST",
      }),
      invalidatesTags: ["Task"],
    }),

    getTaskActivities: builder.query({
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
      providesTags: ["Task"],
    }),




    // Gantt Chart
    getTaskGanttChartData: builder.query({
      query: (id: string | number) => ({
        url: `/tasks/${id}/gantt`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Task","Project"],
    }),

    updateTaskDurationInGantt: builder.mutation({
      query: ({ id, taskId, data }: { id: string | number; taskId: string | number; data: any }) => ({
        url: `/tasks/${id}/gantt/tasks/${taskId}`,
        method: "PATCH",
        data,
      }),
       invalidatesTags: ["Task","Project"],
     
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
      invalidatesTags: ["Task"],
     
    }),

    deleteTaskLabelEvent: builder.mutation({
      query: ({
        id,
        labelId,
        eventId,
      }: {
        id: string | number;
        labelId: string | number;
        eventId: string | number;
      }) => ({
        url: `/tasks/${id}/gantt/labels/${labelId}/events/${eventId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Task"],
    }),
  }),
});

export const {
  useCreateTaskMutation,
  useGetAllTasksQuery,
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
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
  useUploadTaskFileMutation,
  useDeleteTaskFileMutation,
  useGetActiveTaskLabelsQuery,
  useToggleTaskLabelMutation,
  useGetTaskActivitiesQuery,
  useGetTaskGanttChartDataQuery,
  useUpdateTaskDurationInGanttMutation,
  useUpdateTaskLabelEventMutation,
  useDeleteTaskLabelEventMutation,
} = tasksApi;
