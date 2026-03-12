/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";
import { addProjectToCache, removeProjectFromCache, updateProjectInCache } from "../utils/RtkQueryProjectCacheUpdate";
import { RootState } from "../store";
import { projectStore } from "@/components/modules/dashboard/allProjects/ProjectDataContext";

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

    getAllProjects: builder.query<any, { page?: number; limit?: number; search?: string; statusId?: string; priority?: string; sortBy?: string; sortOrder?: string; [key: string]: any }>({
      query: (params) => ({
        url: "/projects",
        method: "GET",
        params,
      }),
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
      async onQueryStarted({ id, data }, { dispatch, getState, queryFulfilled }) {
        const patchResultById = dispatch(
          projectsApi.util.updateQueryData("getProjectById", id.toString(), (draft) => {
            Object.assign(draft, data);
          })
        );
        
        try {
          const { data: result } = await queryFulfilled;
          const updatedProject = result.data || result;
          if (updatedProject) {
            updateProjectInCache(dispatch, getState() as RootState, updatedProject);
          }
        } catch (err) {
          console.error("updateProject cache update failed", err);
          patchResultById.undo();
        }
      },
    }),



    deleteProject: builder.mutation({
      query: (id: string | number) => ({
        url: `/projects/${id}`,
        method: "DELETE",
      }),
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        const state = getState() as any;
        const projectToRemove = projectStore.getState().allProjects.get(id.toString());
        try {
          await queryFulfilled;
          removeProjectFromCache(dispatch, state, id.toString(), projectToRemove);
        } catch (err) {
          console.error("deleteProject cache update failed", err);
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
      invalidatesTags: ["Project", "Timeline"],
    }),

    updateProjectNote: builder.mutation({
      query: ({ id, noteId, data }: { id: string | number; noteId: string | number; data: any }) => ({
        url: `/projects/${id}/notes/${noteId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Project", "Timeline"],
    }),

    deleteProjectNote: builder.mutation({
      query: ({ id, noteId }: { id: string | number; noteId: string | number }) => ({
        url: `/projects/${id}/notes/${noteId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project", "Timeline"],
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
      invalidatesTags: ["Project", "Timeline"],
    }),

    updateProjectUpdate: builder.mutation({
      query: ({ id, updateId, data }: { id: string | number; updateId: string | number; data: any }) => ({
        url: `/projects/${id}/updates/${updateId}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Project", "Timeline"],
    }),

    deleteProjectUpdate: builder.mutation({
      query: ({ id, updateId }: { id: string | number; updateId: string | number }) => ({
        url: `/projects/${id}/updates/${updateId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project", "Timeline"],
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
      providesTags: ["Timeline", "Task"],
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
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Timeline"],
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
