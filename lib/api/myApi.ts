/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

const myApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyProjects: builder.query({
      query: (params) => ({
        url: "/my/projects",
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Project"],
    }),

    getMyTasks: builder.query({
      query: (params) => ({
        url: "/my/tasks",
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => response.data || response,
      providesTags: ["Task"],
    }),
  }),
});

export const {
  useGetMyProjectsQuery,
  useGetMyTasksQuery,
} = myApi;
