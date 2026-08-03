"use server";

import axios, { AxiosError } from "axios";

import { cookies } from "next/headers";

/**
 * Cookie names are `boAccessToken` / `boRefreshToken` — deliberately distinct from the
 * customer session's `accessToken` / `refreshToken` (services/authServices.ts). Both
 * the customer app and the back office are served from the same origin (path-based
 * routing under `/backOffice/*`, not a subdomain — see ADR-001), so if the two
 * sessions shared cookie names, signing in to one would silently overwrite the other's
 * token in the same browser. Distinct names are what makes that path-based deployment
 * safe without needing separate origins/subdomains.
 */
const ACCESS_TOKEN_COOKIE = "boAccessToken";
const REFRESH_TOKEN_COOKIE = "boRefreshToken";

interface BackofficeAuthEnvelope<T> {
  success: boolean;
  data: T;
}

interface BackofficeRefreshData {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  mustChangePassword: boolean;
  profile: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    permissions: string[];
  };
}

export const setBackofficeTokensInCookies = async (
  accessToken: string,
  refreshToken?: string
) => {
  const cookieStore = await cookies();
  // Not httpOnly — both the `proxy` middleware gate and the axios request interceptor read
  // it — but everything else is locked down. The customer `accessToken` is set with no
  // options at all (services/authServices.ts); matching that here would ship the
  // higher-value staff bearer token over plaintext HTTP the moment the app is reached over
  // http://, so this deliberately does not copy that precedent. `sameSite: "lax"` rather
  // than "strict" so a link into /backOffice/* from an email still arrives authenticated.
  cookieStore.set(ACCESS_TOKEN_COOKIE, accessToken, {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  if (refreshToken) {
    cookieStore.set(REFRESH_TOKEN_COOKIE, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });
  }
};

export const getBackofficeAccessTokenFromCookies = async () => {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
};

export const removeBackofficeTokensFromCookies = async () => {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(REFRESH_TOKEN_COOKIE);
};

// Back-office logout helper
export const backofficeLogoutCookies = async () => {
  await removeBackofficeTokensFromCookies();
};

// get new back-office access token from the back-office refresh token
export const getNewBackofficeAccessToken = async (): Promise<string | null> => {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

    if (!refreshToken) {
      console.error("No back-office refresh token available");
      return null;
    }

    const res = await axios.post<BackofficeAuthEnvelope<BackofficeRefreshData>>(
      `${process.env.NEXT_PUBLIC_BASE_API}/back-office/auth/refresh`,
      { refreshToken }
    );

    // Extract tokens from the nested data object
    const accessToken = res.data.data?.accessToken;
    const newRefreshToken = res.data.data?.refreshToken;

    if (!accessToken) {
      console.error("No access token in back-office refresh response");
      return null;
    }

    await setBackofficeTokensInCookies(accessToken, newRefreshToken);
    return accessToken;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      const status = error.response.status;

      // 401 means the back-office refresh token is expired or invalid
      if (status === 401) {
        console.error("Back-office refresh token expired or invalid (401)");
        // Clear only the back-office cookies on server side — never touches
        // accessToken/refreshToken/onboarding_finished, which belong to the
        // customer session.
        await removeBackofficeTokensFromCookies();
        return null;
      }

      console.error("Error refreshing back-office token:", error.response.data);
    } else {
      console.error("Unknown error refreshing back-office token:", error);
    }

    // Clear back-office tokens when refresh fails, for any other reason too
    await removeBackofficeTokensFromCookies();
    return null;
  }
};
