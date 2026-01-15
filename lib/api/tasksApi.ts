/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

const tasksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Task CRUD
    createTask: builder.mutation({
      query: (data) => ({
        url: "/tasks",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Task"],
    }),

    getAllTasks: builder.query({
      query: (params) => ({
        url: "/tasks",
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => response.data || response,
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
      async onQueryStarted({ id, data }, { dispatch, queryFulfilled }) {
        const patchResultById = dispatch(
          tasksApi.util.updateQueryData("getTaskById", id.toString(), (draft) => {
            Object.assign(draft, data);
          })
        );
        const patchResultAll = dispatch(
          tasksApi.util.updateQueryData("getAllTasks", undefined, (draft: any[]) => {
            if (Array.isArray(draft)) {
              const task = draft.find((t) => t.id === id);
              if (task) {
                Object.assign(task, data);
              }
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResultById.undo();
          patchResultAll.undo();
        }
      },
      invalidatesTags: ["Task", "Project"],
    }),

    deleteTask: builder.mutation({
      query: (id: string | number) => ({
        url: `/tasks/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Task", "Project"],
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
      invalidatesTags: ["Task"],
    }),

    updateTaskNote: builder.mutation({
      query: ({ id, noteId, data }: { id: string | number; noteId: string | number; data: any }) => ({
        url: `/tasks/${id}/notes/${noteId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Task"],
    }),

    deleteTaskNote: builder.mutation({
      query: ({ id, noteId }: { id: string | number; noteId: string | number }) => ({
        url: `/tasks/${id}/notes/${noteId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Task"],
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
} = tasksApi;
