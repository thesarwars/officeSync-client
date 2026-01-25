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
      async onQueryStarted({ id, data }, { dispatch, queryFulfilled }) {
        // We need to access the store to get the current list of statuses, users, etc. if we want to be super precise
        // But for now, we can at least handle the basic fields and some nested ones if they are simple enough.
        // For nested objects like status, lead, team, we might need to look them up or just update the ID and hope the UI handles it.
        // However, if we want the UI to reflect the change *instantly* and the UI relies on project.status.name, we need to patch the whole object.       
        const patchResultById = dispatch(
          projectsApi.util.updateQueryData("getProjectById", id.toString(), (draft) => {
        
            Object.assign(draft, data);
          
          })
        );
        const patchResultAll = dispatch(
          projectsApi.util.updateQueryData("getAllProjects", undefined, (draft: any[]) => {
            const project = draft.find((p) => p.id === id);
            if (project) {
              Object.assign(project, data);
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
    getProjectGanttChartData: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/gantt`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project","Task"],
    }),

    updateProjectTaskDuration: builder.mutation({
      query: ({ id, taskId, data }: { id: string | number; taskId: string | number; data: any }) => ({
        url: `/projects/${id}/gantt/tasks/${taskId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Project","Task"],
     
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

    updateProjectLabelEvent: builder.mutation({
      query: ({ id, labelId, eventId, data }: { id: string|number; labelId: string|number; eventId: string|number; data: any }) => ({
        url: `/projects/${id}/gantt/labels/${labelId}/events/${eventId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Project"],
  
    }),

    deleteProjectLabelEvent: builder.mutation({
      query: ({ id, labelId, eventId }: { id: string|number; labelId: string|number; eventId: string|number }) => ({
        url: `/projects/${id}/gantt/labels/${labelId}/events/${eventId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project"],
    }),

    getProjectTimeline: builder.query({
      query: ({ id, page = 1, limit = 10 }: { id: string | number; page?: number; limit?: number }) => ({
        url: `/projects/${id}/timeline`,
        method: "GET",
        params: { page, limit },
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project","Task",],
    }),

    // Project Labels
    getActiveProjectLabels: builder.query({
      query: (id: string | number) => ({
        url: `/projects/${id}/labels`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    toggleProjectLabel: builder.mutation({
      query: ({ projectId, labelId }: { projectId: string | number; labelId: string | number }) => ({
        url: `/projects/${projectId}/labels/${labelId}/toggle`,
        method: "POST",
      }),
      invalidatesTags: ["Project"],
    }),

    getProjectActivities: builder.query({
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
      serializeQueryArgs: ({ queryArgs }: { queryArgs: any }) => {
        const { id, actionTypes, actorId, fromDate, toDate } = queryArgs;
        return { id, actionTypes, actorId, fromDate, toDate };
      },
      merge: (currentCache: any, newItems: any, { arg }: { arg: any }) => {
        if (arg.page === 1) {
          return newItems;
        }
        return {
          ...newItems,
          data: [...(currentCache.data || []), ...newItems.data],
        };
      },
      forceRefetch({ currentArg, previousArg }: { currentArg: any; previousArg: any }) {
        return currentArg?.page !== previousArg?.page;
      },
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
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
  useGetProjectGanttChartDataQuery,
  useUpdateProjectTaskDurationMutation,
  useGetLabelEventsQuery,
  useCreateLabelEventMutation,
  useUpdateProjectLabelEventMutation,
  useDeleteProjectLabelEventMutation,
  useGetProjectTimelineQuery,
  useGetActiveProjectLabelsQuery,
  useToggleProjectLabelMutation,
  useGetProjectActivitiesQuery,
} = projectsApi;
