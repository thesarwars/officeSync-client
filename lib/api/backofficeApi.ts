import { createApi } from "@reduxjs/toolkit/query/react";

import { backofficeBaseQuery } from "@/helpers/axios/backofficeBaseQuery";
import type { BackofficeRole } from "@/lib/slice/backofficeUserSlice";

// Every response is wrapped by the backend's global TransformInterceptor, so the real
// payload lives at `response.data.data`. Mirrors AuthenticateResponse in
// lib/api/authApi.ts.
interface BackofficeApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp?: string;
  path?: string;
}

// Shared by the login/refresh response and GET /back-office/auth/me — see
// BackOfficeProfileDto in
// backend/src/modules/back-office/auth/dto/back-office-auth.dto.ts.
export interface BackofficeStaffProfile {
  id: string;
  email: string;
  fullName: string;
  role: BackofficeRole;
  permissions: string[];
}

// POST /back-office/auth/login and POST /back-office/auth/refresh response body
// (BackOfficeSessionResponseDto).
export interface BackofficeSessionResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  mustChangePassword: boolean;
  profile: BackofficeStaffProfile;
}

// GET /back-office/auth/me response body (BackOfficeMeResponseDto: BackOfficeProfileDto
// + mustChangePassword).
export interface BackofficeMeResponse extends BackofficeStaffProfile {
  mustChangePassword: boolean;
}

export interface BackofficeLoginRequest {
  email: string;
  password: string;
}

export interface BackofficeRefreshRequest {
  refreshToken: string;
}

export interface BackofficeChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// This is its own createApi, not baseApi.injectEndpoints — baseApi's baseQuery is
// bound to the customer axiosInstance, so injecting here would send the customer's
// accessToken on back-office requests instead of boAccessToken. See ADR-001.
export const backofficeApi = createApi({
  reducerPath: "backofficeApi",
  baseQuery: backofficeBaseQuery({
    baseUrl: `${process.env.NEXT_PUBLIC_BASE_API}`,
  }),
  tagTypes: ["BackofficeMe"],
  endpoints: (builder) => ({
    backofficeLogin: builder.mutation<
      BackofficeApiEnvelope<BackofficeSessionResponse>,
      BackofficeLoginRequest
    >({
      query: (body) => ({
        url: "/back-office/auth/login",
        method: "POST",
        data: body,
      }),
    }),
    backofficeRefresh: builder.mutation<
      BackofficeApiEnvelope<BackofficeSessionResponse>,
      BackofficeRefreshRequest
    >({
      query: (body) => ({
        url: "/back-office/auth/refresh",
        method: "POST",
        data: body,
      }),
    }),
    // 204 No Content on success — no envelope, no body.
    backofficeLogout: builder.mutation<void, void>({
      query: () => ({
        url: "/back-office/auth/logout",
        method: "POST",
      }),
    }),
    getBackofficeMe: builder.query<
      BackofficeApiEnvelope<BackofficeMeResponse>,
      void
    >({
      query: () => ({
        url: "/back-office/auth/me",
        method: "GET",
      }),
      providesTags: ["BackofficeMe"],
    }),
    backofficeChangePassword: builder.mutation<
      void,
      BackofficeChangePasswordRequest
    >({
      query: (body) => ({
        url: "/back-office/auth/change-password",
        method: "POST",
        data: body,
      }),
      invalidatesTags: ["BackofficeMe"],
    }),
  }),
});

export const {
  useBackofficeLoginMutation,
  useBackofficeRefreshMutation,
  useBackofficeLogoutMutation,
  useGetBackofficeMeQuery,
  useLazyGetBackofficeMeQuery,
  useBackofficeChangePasswordMutation,
} = backofficeApi;
