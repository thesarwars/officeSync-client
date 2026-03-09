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
      // Generic uploads shouldn't cross-invalidate unrelated lists like Projects/Tasks
      // Specific refreshes are handled by uploadTaskFile/uploadProjectFile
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
