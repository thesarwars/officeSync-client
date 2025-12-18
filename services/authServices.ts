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
      throw new Error("No refresh token available");
    }

    const res = await axios.post(
      `${process.env.NEXT_PUBLIC_BASE_API}/auth/refresh`,
      { refreshToken }
    );

    const { accessToken, refreshToken: newRefreshToken } = res.data;
    await setTokenInCookies(accessToken, newRefreshToken);
    return accessToken;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("Error refreshing token:", error.response.data);
    } else {
      console.error("Unknown error refreshing token:", error);
    }
    await logout();
    return null;
  }
};


