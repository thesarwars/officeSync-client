import { baseApi } from "./baseApi";

const settingsApi = baseApi.injectEndpoints({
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
    getTaskLabels: builder.query({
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
      invalidatesTags: ["Settings"],
    }),

    updateTaskLabel: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/settings/tasks/labels/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    deleteTaskLabel: builder.mutation({
      query: (id) => ({
        url: `/settings/tasks/labels/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Settings"],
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
    getProjectLabels: builder.query({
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
      invalidatesTags: ["Settings"],
    }),

    updateProjectLabel: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/settings/projects/labels/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["Settings"],
    }),

    deleteProjectLabel: builder.mutation({
      query: (id) => ({
        url: `/settings/projects/labels/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Settings"],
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
