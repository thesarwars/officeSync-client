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
} = settingsApi;
