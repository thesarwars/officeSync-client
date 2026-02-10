/* eslint-disable @typescript-eslint/no-explicit-any */
import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import type { AxiosRequestConfig } from "axios";
import { axiosInstance } from "./axiosInstance";

// import { IMeta } from "@/types/responseType";


export const axiosBaseQuery =
  (
    { baseUrl }: { baseUrl: string } = { baseUrl: "" }
  ): BaseQueryFn<
    {
      url: string;
      method?: AxiosRequestConfig["method"];
      data?: AxiosRequestConfig["data"];
      params?: AxiosRequestConfig["params"];
      headers?: AxiosRequestConfig["headers"];
      // meta?: IMeta;
      contentType?: string;
      withCredentials?: boolean;
      responseType?: AxiosRequestConfig["responseType"];
    },
    unknown,
    unknown
  > =>
   
  async ({ url, method, data, params, contentType, withCredentials = false, responseType }) => {
    try {
      const result = await axiosInstance({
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
      const err = axiosError as any;
      return {
        error: {
          status: err?.statusCode || err?.response?.status,
          data: err?.response?.data || err,
          // data: err.response?.data || err.message || err,
        },
      };
    }
  };
