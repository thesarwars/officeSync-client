/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

const fileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    uploadFile: builder.mutation({
      query: (formData: FormData) => ({
        url: "/files/upload",
        method: "POST",
        data: formData,
        contentType: "multipart/form-data",
      }),
      async onQueryStarted(formData, { dispatch, queryFulfilled, getState }) {
        try {
          const { data: result } = await queryFulfilled;
          const newFile = result.data || result;
          
          if (newFile) {
            const projectId = formData.get("projectId") as string;
            const taskId = formData.get("taskId") as string;
            const projectUpdateId = formData.get("projectUpdateId") as string;

            // 1. Update Project Files Cache
            if (projectId) {
              const { addFileToProjectFilesCache } = await import("../utils/RtkQueryProjectCacheUpdate");
              addFileToProjectFilesCache(dispatch, projectId, newFile);
            }

            // 2. Update Task Files Cache
            if (taskId) {
              const { addFileToTaskFilesCache } = await import("../utils/RtkQueryTaskCacheUpdate");
              addFileToTaskFilesCache(dispatch, taskId, newFile);
            }

            // 3. Update Project Update Cache (if applicable)
            if (projectId && projectUpdateId) {
              const { addFileToProjectUpdateInCache } = await import("../utils/RtkQueryProjectCacheUpdate");
              addFileToProjectUpdateInCache(dispatch, getState() as any, projectId, projectUpdateId, newFile);
            }
          }
        } catch (error) {
          console.error("File upload cache sync failed:", error);
        }
      },
    }),

    listFiles: builder.query({
      query: (params: {
        projectId?: string;
        taskId?: string;
        chatId?: string;
        uploaderId?: string;
        mimeType?: string;
        source?: string;
        page?: number;
        limit?: number;
      }) => ({
        url: "/files",
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => {
        return response.data || response;
      },
    }),

    getFileDataById: builder.query({
      query: (id: string) => ({
        url: `/files/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => {
        return response.data || response;
      },
    }),

    renameFile: builder.mutation({
      query: ({ id, originalName }: { id: string; originalName: string }) => ({
        url: `/files/${id}`,
        method: "PATCH",
        data: { originalName },
      }),
    }),

    deleteFile: builder.mutation({
      query: (id: string) => ({
        url: `/files/${id}`,
        method: "DELETE",
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled, getState }) {
        try {
          await queryFulfilled;
          const fileId = id.toString();
          const state = getState() as any;

          // 1. Remove from Project Files Cache
          const { removeFileFromProjectFilesCache } = await import("../utils/RtkQueryProjectCacheUpdate");
          removeFileFromProjectFilesCache(dispatch, state, fileId);

          // 2. Remove from Task Files Cache
          const { removeFileFromTaskFilesCache } = await import("../utils/RtkQueryTaskCacheUpdate");
          removeFileFromTaskFilesCache(dispatch, state, fileId);
          
        } catch (error) {
          console.error("File deletion cache sync failed:", error);
        }
      },
    }),

    downloadFile: builder.query({
      query: (id: string) => ({
        url: `/files/${id}/download`,
        method: "GET",
        responseType: "blob", // Important for file downloads
      }),
    }),

    viewFile: builder.query({
      query: (id: string) => ({
        url: `/files/${id}/view`,
        method: "GET",
        responseType: "blob",
      }),
    }),
  }),
});

export const {
  useUploadFileMutation,
  useListFilesQuery,
  useGetFileDataByIdQuery,
  useRenameFileMutation,
  useDeleteFileMutation,
  useDownloadFileQuery,
  useLazyDownloadFileQuery,
  useViewFileQuery,
  useLazyViewFileQuery,
} = fileApi;
