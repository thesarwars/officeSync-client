import {
  getBackofficeAccessTokenFromCookies,
  getNewBackofficeAccessToken,
} from "@/services/backofficeAuthServices";
import { clearBackofficeSession } from "@/helpers/backofficeSessionHelper";
import { IGenericErrorResponse } from "@/types/responseType/ResponseTypes";
import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

// Separate axios instance bound to the back-office session (boAccessToken /
// boRefreshToken cookies), never the customer accessToken/refreshToken pair used by
// helpers/axios/axiosInstance.ts. Sharing an instance would mean a staff 401 clearing
// (or refreshing) a customer's session and vice versa — see ADR-001.
const backofficeAxiosInstance = axios.create();
backofficeAxiosInstance.defaults.headers.post["Content-Type"] = "application/json";
backofficeAxiosInstance.defaults.headers.put["Content-Type"] = "application/json";
backofficeAxiosInstance.defaults.headers.patch["Content-Type"] = "application/json";
backofficeAxiosInstance.defaults.headers["Accept"] = "application/json";
backofficeAxiosInstance.defaults.timeout = 60000;

interface RetryableAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface BackofficeErrorResponseData {
  statusCode?: number;
  message?: string;
  error?: string;
}

// A 401 from these two routes must not trigger the refresh-and-retry/clear-session
// flow: a 401 from `login` is "wrong email or password" (the sign-in form needs to
// show that, not redirect away), and a 401 from `refresh` means the refresh token
// itself is dead — `getNewBackofficeAccessToken` already clears the back-office
// cookies in that case, so retrying it here would just loop. Mirrors how the customer
// instance excludes `/auth/callback`.
const BACKOFFICE_AUTH_REFRESH_EXCLUDED_PATHS = [
  "/back-office/auth/login",
  "/back-office/auth/refresh",
  // change-password returns 401 for "current password is incorrect", not only for a dead
  // token. Without this exclusion a mistyped current password would rotate the refresh
  // token and silently REPLAY the same wrong password — two Argon2 verifies and a
  // double-counted audit row per typo — and if that refresh happened to fail, a single
  // typo would sign the operator out instead of showing the error.
  "/back-office/auth/change-password",
];

const isExcludedFromRefreshFlow = (url?: string): boolean =>
  !!url && BACKOFFICE_AUTH_REFRESH_EXCLUDED_PATHS.some((path) => url.includes(path));

// Add a request interceptor
backofficeAxiosInstance.interceptors.request.use(
  async (config): Promise<InternalAxiosRequestConfig> => {
    const accessToken = await getBackofficeAccessTokenFromCookies();

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

/**
 * In-flight refresh, shared by every concurrent 401.
 *
 * The backend rotates the refresh token on every exchange, so two simultaneous refreshes
 * are not idempotent: the second presents a token the first already consumed, gets a 401,
 * and `getNewBackofficeAccessToken` clears the cookies the winner just wrote — signing the
 * operator out at the exact moment the session was successfully renewed. With several
 * panel queries in one layout (STORY-033 onward), that is the *normal* path once an access
 * token expires, not an edge case. Collapsing them onto one promise makes the rotation
 * happen exactly once.
 */
let inFlightRefresh: Promise<string | null> | null = null;

const refreshAccessTokenOnce = (): Promise<string | null> => {
  inFlightRefresh ??= getNewBackofficeAccessToken().finally(() => {
    inFlightRefresh = null;
  });
  return inFlightRefresh;
};

// Add a response interceptor
backofficeAxiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },

  async function (error: AxiosError<BackofficeErrorResponseData>) {
    const originalRequest = error.config as RetryableAxiosRequestConfig | undefined;

    // Handle 401 Unauthorized errors (expired back-office access token)
    if (
      error?.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isExcludedFromRefreshFlow(originalRequest.url)
    ) {
      originalRequest._retry = true;

      try {
        const newAccessToken = await refreshAccessTokenOnce();

        if (newAccessToken) {
          // Successfully refreshed token, retry the original request
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return backofficeAxiosInstance(originalRequest);
        } else {
          // Refresh token expired or invalid — clear only the back-office session
          console.error("Back-office token refresh failed - clearing session");
          clearBackofficeSession();
          return Promise.reject(error);
        }
      } catch (refreshError) {
        console.error("Back-office token refresh error:", refreshError);
        clearBackofficeSession();
        return Promise.reject(error);
      }
    }

    // Preserve the real HTTP status (401/403/429/503, etc.) so the UI can
    // distinguish them, even though the shape matches IGenericErrorResponse.
    const responseObject: IGenericErrorResponse = {
      statusCode:
        error?.response?.data?.statusCode || error?.response?.status || 500,
      message: error?.response?.data?.message || "Something went wrong!",
      errorType: error?.response?.data?.error || "Unexpected error",
    };

    return Promise.reject(responseObject);
  },
);

export { backofficeAxiosInstance };
