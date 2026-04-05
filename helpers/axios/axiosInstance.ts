/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  getAccessTokenFromCookies,
  getNewAccessToken,
} from "@/services/authServices";
import { clearSession } from "@/helpers/sessionHelper";
import { IGenericErrorResponse } from "@/types/responseType/ResponseTypes";
import axios, { AxiosResponse } from "axios";

const axiosInstance = axios.create();
axiosInstance.defaults.headers.post["Content-Type"] = "application/json";
axiosInstance.defaults.headers.put["Content-Type"] = "application/json";
axiosInstance.defaults.headers.patch["Content-Type"] = "application/json";
axiosInstance.defaults.headers["Accept"] = "application/json";
axiosInstance.defaults.timeout = 60000;

// Add a request interceptor
axiosInstance.interceptors.request.use(
  async (config): Promise<any> => {
    const accessToken = await getAccessTokenFromCookies();

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },

  async function (error) {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors (Expired Token)
    if (error?.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const newAccessToken = await getNewAccessToken();
        
        if (newAccessToken) {
          // Successfully refreshed token, retry the original request
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosInstance(originalRequest);
        } else {
          // Token refresh failed (refresh token expired or invalid)
          // Clear client-side session and redirect to login
          console.error("Token refresh failed - clearing session");
          
          // Don't clear session if we're already in the auth callback flow
          if (!originalRequest.url?.includes("/auth/callback")) {
            clearSession();
          }
          return Promise.reject(error);
        }
      } catch (refreshError) {
        // Token refresh threw an error
        console.error("Token refresh error:", refreshError);
        
        // Don't clear session if we're already in the auth callback flow
        if (!originalRequest.url?.includes("/auth/callback")) {
          clearSession();
        }
        return Promise.reject(error);
      }
    }

    const responseObject: IGenericErrorResponse = {
      statusCode: error?.response?.data?.statusCode || 500,
      message: error?.response?.data?.message || "Something went wrong!",
      errorType: error?.response?.data?.error || "Unexpected error",
    };

    return Promise.reject(responseObject);
  }
);

export { axiosInstance };