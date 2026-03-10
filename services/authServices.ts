"use server";

import axios, { AxiosError } from "axios";

import { cookies } from "next/headers";

export const setTokenInCookies = async (
  accessToken: string,
  refreshToken?: string
) => {
  const cookieStore = await cookies();
  cookieStore.set("accessToken", accessToken);
  if (refreshToken) {
    cookieStore.set("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });
  }
};

export const getAccessTokenFromCookies = async () => {
  const cookieStore = await cookies();
  return cookieStore.get("accessToken")?.value;
};

export const removeTokenFromCookies = async () => {
  const cookieStore = await cookies();
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
  cookieStore.delete("onboarding_finished");
};

// Logout helper
export const logout = async () => {
  await removeTokenFromCookies();
};

// get new access token from refresh token
export const getNewAccessToken = async (): Promise<string | null> => {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;

    if (!refreshToken) {
      console.error("No refresh token available");
      return null;
    }

    const res = await axios.post(
      `${process.env.NEXT_PUBLIC_BASE_API}/auth/refresh`,
      { refreshToken }
    );

    // Extract tokens from the nested data object
    const accessToken = res.data.data?.accessToken;
    const newRefreshToken = res.data.data?.refreshToken;
    
    if (!accessToken) {
      console.error("No access token in refresh response");
      return null;
    }

    await setTokenInCookies(accessToken, newRefreshToken);
    return accessToken;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      const status = error.response.status;
      
      // 401 means refresh token is expired or invalid
      if (status === 401) {
        console.error("Refresh token expired or invalid (401)");
        // Clear cookies on server side
        await removeTokenFromCookies();
        return null;
      }
      
      console.error("Error refreshing token:", error.response.data);
    } else {
      console.error("Unknown error refreshing token:", error);
    }
    
    // Clear tokens when refresh fails
    await removeTokenFromCookies();
    return null;
  }
};
