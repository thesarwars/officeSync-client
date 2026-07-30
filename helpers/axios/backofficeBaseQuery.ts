import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import type { AxiosRequestConfig } from "axios";
import { IGenericErrorResponse } from "@/types/responseType/ResponseTypes";
import { backofficeAxiosInstance } from "./backofficeAxiosInstance";

// Mirrors helpers/axios/axiosBaseQuery.ts, bound to backofficeAxiosInstance instead of
// the customer axiosInstance — see that instance's file doc for why they must stay
// separate. Kept structurally identical (same `{ status, data }` RTK Query error
// shape) so error handling in components reads the same across both stacks.
export const backofficeBaseQuery =
  (
    { baseUrl }: { baseUrl: string } = { baseUrl: "" }
  ): BaseQueryFn<
    {
      url: string;
      method?: AxiosRequestConfig["method"];
      data?: AxiosRequestConfig["data"];
      params?: AxiosRequestConfig["params"];
      headers?: AxiosRequestConfig["headers"];
      contentType?: string;
      withCredentials?: boolean;
      responseType?: AxiosRequestConfig["responseType"];
    },
    unknown,
    unknown
  > =>
  async ({
    url,
    method,
    data,
    params,
    contentType,
    withCredentials = false,
    responseType,
  }) => {
    try {
      const result = await backofficeAxiosInstance({
        url: baseUrl + url,
        method,
        data,
        params,
        headers: {
          "Content-Type": contentType || "application/json",
        },
        withCredentials,
        responseType,
      });

      return { data: result?.data };
    } catch (axiosError) {
      // The response interceptor in backofficeAxiosInstance.ts normalises most
      // failures to IGenericErrorResponse before this catch ever sees them; the one
      // exception is a failed 401 refresh, which rejects the raw AxiosError instead so
      // the retry logic there can inspect it. Handle both shapes here, and preserve
      // the real HTTP status (401 / 403 / 429 / 503) either way — the UI needs to
      // distinguish them.
      const err = axiosError as IGenericErrorResponse & {
        response?: { status?: number; data?: unknown };
      };
      return {
        error: {
          status: err?.statusCode || err?.response?.status,
          data: err?.response?.data || err,
        },
      };
    }
  };
