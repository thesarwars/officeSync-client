/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

export const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Profile Settings
    getProfileSettings: builder.query({
      query: () => ({
        url: "/settings/profile",
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),

    updateProfileSettings: builder.mutation({
      query: (data) => ({
        url: "/settings/profile",
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    // Notification Settings
    getNotificationSettings: builder.query({
      query: () => ({
        url: "/settings/notifications",
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),

    updateNotificationSettings: builder.mutation({
      query: (data) => ({
        url: "/settings/notifications",
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    // General Settings
    getGeneralSettings: builder.query({
      query: () => ({
        url: "/settings/general",
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),

    updateGeneralSettings: builder.mutation({
      query: (data) => ({
        url: "/settings/general",
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    // Task Labels
    getTaskLabels: builder.query<any, void>({
      query: () => ({
        url: "/settings/tasks/labels",
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),

    createTaskLabel: builder.mutation({
      query: (data) => ({
        url: "/settings/tasks/labels",
        method: "POST",
        data,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const newLabel = result.data || result;
          if (newLabel) {
            const { addLabelToCache } = await import("../utils/RtkQuerySettingsCacheUpdate");
            addLabelToCache(dispatch, "task", newLabel);
          }
        } catch (err) {
          console.error("createTaskLabel cache update failed", err);
        }
      },
    }),

    updateTaskLabel: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/settings/tasks/labels/${id}`,
        method: "PATCH",
        data,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const updatedLabel = result.data || result;
          if (updatedLabel) {
            const { updateLabelInCache } = await import("../utils/RtkQuerySettingsCacheUpdate");
            updateLabelInCache(dispatch, "task", updatedLabel);
          }
        } catch (err) {
          console.error("updateTaskLabel cache update failed", err);
        }
      },
    }),

    deleteTaskLabel: builder.mutation({
      query: (id) => ({
        url: `/settings/tasks/labels/${id}`,
        method: "DELETE",
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          const { removeLabelFromCache } = await import("../utils/RtkQuerySettingsCacheUpdate");
          removeLabelFromCache(dispatch, "task", id);
        } catch (err) {
          console.error("deleteTaskLabel cache update failed", err);
        }
      },
    }),

    // Project Update Types
    getProjectUpdateTypes: builder.query({
      query: () => ({
        url: "/settings/projects/update-types",
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),

    createProjectUpdateType: builder.mutation({
      query: (data) => ({
        url: "/settings/projects/update-types",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    updateProjectUpdateType: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/settings/projects/update-types/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    deleteProjectUpdateType: builder.mutation({
      query: (id) => ({
        url: `/settings/projects/update-types/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Settings"],
    }),

    // Project Labels
    getProjectLabels: builder.query<any, void>({
      query: () => ({
        url: "/settings/projects/labels",
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),

    createProjectLabel: builder.mutation({
      query: (data) => ({
        url: "/settings/projects/labels",
        method: "POST",
        data,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const newLabel = result.data || result;
          if (newLabel) {
            const { addLabelToCache } = await import("../utils/RtkQuerySettingsCacheUpdate");
            addLabelToCache(dispatch, "project", newLabel);
          }
        } catch (err) {
          console.error("createProjectLabel cache update failed", err);
        }
      },
    }),

    updateProjectLabel: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/settings/projects/labels/${id}`,
        method: "PATCH",
        data,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          const updatedLabel = result.data || result;
          if (updatedLabel) {
            const { updateLabelInCache } = await import("../utils/RtkQuerySettingsCacheUpdate");
            updateLabelInCache(dispatch, "project", updatedLabel);
          }
        } catch (err) {
          console.error("updateProjectLabel cache update failed", err);
        }
      },
    }),

    deleteProjectLabel: builder.mutation({
      query: (id) => ({
        url: `/settings/projects/labels/${id}`,
        method: "DELETE",
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          const { removeLabelFromCache } = await import("../utils/RtkQuerySettingsCacheUpdate");
          removeLabelFromCache(dispatch, "project", id);
        } catch (err) {
          console.error("deleteProjectLabel cache update failed", err);
        }
      },
    }),

    // Project Statuses
    getProjectStatuses: builder.query({
      query: () => ({
        url: "/settings/projects/statuses",
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),

    createProjectStatus: builder.mutation({
      query: (data) => ({
        url: "/settings/projects/statuses",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    updateProjectStatuses: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/settings/projects/statuses/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    deleteProjectStatus: builder.mutation({
      query: (id) => ({
        url: `/settings/projects/statuses/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Settings"],
    }),

    // Task Statuses
    getTaskStatuses: builder.query({
      query: () => ({
        url: "/settings/tasks/statuses",
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),

    createTaskStatus: builder.mutation({
      query: (data) => ({
        url: "/settings/tasks/statuses",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    updateTaskStatuses: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/settings/tasks/statuses/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    deleteTaskStatus: builder.mutation({
      query: (id) => ({
        url: `/settings/tasks/statuses/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Settings"],
    }),
  }),
});

export const {
  useGetProfileSettingsQuery,
  useUpdateProfileSettingsMutation,
  useGetNotificationSettingsQuery,
  useUpdateNotificationSettingsMutation,
  useGetGeneralSettingsQuery,
  useUpdateGeneralSettingsMutation,
  useGetTaskLabelsQuery,
  useCreateTaskLabelMutation,
  useUpdateTaskLabelMutation,
  useDeleteTaskLabelMutation,
  useGetProjectUpdateTypesQuery,
  useCreateProjectUpdateTypeMutation,
  useUpdateProjectUpdateTypeMutation,
  useDeleteProjectUpdateTypeMutation,
  useGetProjectLabelsQuery,
  useCreateProjectLabelMutation,
  useUpdateProjectLabelMutation,
  useDeleteProjectLabelMutation,
  useGetProjectStatusesQuery,
  useCreateProjectStatusMutation,
  useUpdateProjectStatusesMutation,
  useDeleteProjectStatusMutation,
  useGetTaskStatusesQuery,
  useCreateTaskStatusMutation,
  useUpdateTaskStatusesMutation,
  useDeleteTaskStatusMutation,
} = settingsApi;
