/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

const searchApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    globalSearch: builder.query<any, { query: string; page?: number; limit?: number }>({
      query: (params) => ({
        url: "/search",
        method: "GET",
        params,
      }),
    }),
  }),
});

export const { useGlobalSearchQuery } = searchApi;
