/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

const projectsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Project CRUD
    createProject: builder.mutation({
      query: (data) => ({
        url: "/projects",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    getAllProjects: builder.query({
      query: () => ({
        url: "/projects",
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    getProjectById: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    updateProject: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/projects/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    deleteProject: builder.mutation({
      query: (id: string | number) => ({
        url: `/projects/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project"],
    }),

    // Email Linking
    linkEmailToProject: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/projects/${id}/emails`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    getLinkedEmails: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/emails`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    unlinkEmailFromProject: builder.mutation({
      query: ({ id, conversationId }: { id: string | number; conversationId: string }) => ({
        url: `/projects/${id}/emails/${conversationId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project"],
    }),

    // Project Notes
    getProjectNotes: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/notes`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    createProjectNote: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/projects/${id}/notes`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    updateProjectNote: builder.mutation({
      query: ({ id, noteId, data }: { id: string | number; noteId: string | number; data: any }) => ({
        url: `/projects/${id}/notes/${noteId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    deleteProjectNote: builder.mutation({
      query: ({ id, noteId }: { id: string | number; noteId: string | number }) => ({
        url: `/projects/${id}/notes/${noteId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project"],
    }),

    // Project Files
    getProjectFiles: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/files`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    uploadProjectFile: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/projects/${id}/files`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    deleteProjectFile: builder.mutation({
      query: ({ id, fileId }: { id: string | number; fileId: string | number }) => ({
        url: `/projects/${id}/files/${fileId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project"],
    }),

    // Project Updates
    getProjectUpdates: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/updates`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    createProjectUpdate: builder.mutation({
      query: ({ id, data }: { id: string | number; data: any }) => ({
        url: `/projects/${id}/updates`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    updateProjectUpdate: builder.mutation({
      query: ({ id, updateId, data }: { id: string | number; updateId: string | number; data: any }) => ({
        url: `/projects/${id}/updates/${updateId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    deleteProjectUpdate: builder.mutation({
      query: ({ id, updateId }: { id: string | number; updateId: string | number }) => ({
        url: `/projects/${id}/updates/${updateId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project"],
    }),

    // Gantt Chart
    getGanttChartData: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/gantt`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    updateTaskDuration: builder.mutation({
      query: ({ id, taskId, data }: { id: string | number; taskId: string | number; data: any }) => ({
        url: `/projects/${id}/gantt/tasks/${taskId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    // Label Events
    getLabelEvents: builder.query({
      query: ({ id, labelId }: { id: string | number; labelId: string | number }) => ({
        url: `/projects/${id}/gantt/labels/${labelId}/events`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    createLabelEvent: builder.mutation({
      query: ({ id, labelId, data }: { id: string | number; labelId: string | number; data: any }) => ({
        url: `/projects/${id}/gantt/labels/${labelId}/events`,
        method: "POST",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    updateLabelEvent: builder.mutation({
      query: ({ id, labelId, eventId, data }: { id: string|number; labelId: string|number; eventId: string|number; data: any }) => ({
        url: `/projects/${id}/gantt/labels/${labelId}/events/${eventId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Project"],
    }),

    deleteLabelEvent: builder.mutation({
      query: ({ id, labelId, eventId }: { id: string|number; labelId: string|number; eventId: string|number }) => ({
        url: `/projects/${id}/gantt/labels/${labelId}/events/${eventId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project"],
    }),
  }),
});

export const {
  useCreateProjectMutation,
  useGetAllProjectsQuery,
  useGetProjectByIdQuery,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useLinkEmailToProjectMutation,
  useGetLinkedEmailsQuery,
  useUnlinkEmailFromProjectMutation,
  useGetProjectNotesQuery,
  useCreateProjectNoteMutation,
  useUpdateProjectNoteMutation,
  useDeleteProjectNoteMutation,
  useGetProjectFilesQuery,
  useUploadProjectFileMutation,
  useDeleteProjectFileMutation,
  useGetProjectUpdatesQuery,
  useCreateProjectUpdateMutation,
  useUpdateProjectUpdateMutation,
  useDeleteProjectUpdateMutation,
  useGetGanttChartDataQuery,
  useUpdateTaskDurationMutation,
  useGetLabelEventsQuery,
  useCreateLabelEventMutation,
  useUpdateLabelEventMutation,
  useDeleteLabelEventMutation,
} = projectsApi;
