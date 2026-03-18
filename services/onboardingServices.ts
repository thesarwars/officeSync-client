/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { getAccessTokenFromCookies, getNewAccessToken } from "./authServices";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_API;

// Helper to handle auth and token refresh logic
const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  const token = await getAccessTokenFromCookies();
  
  const makeRequest = async (accessToken: string | undefined) => {
    return fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
        Authorization: `Bearer ${accessToken}`,
      },
    });
  };

  let res = await makeRequest(token);

  // If 401, try to refresh token and retry
  if (res.status === 401) {
    const newToken = await getNewAccessToken();
    if (newToken) {
      res = await makeRequest(newToken);
    }
  }

  const data = await res.json();
  if (typeof data === "object" && data !== null) {
    data.statusCode = res.status;
  }
  return data;
};

export const setupTenant = async (data: any) => {
  return await fetchWithAuth("/onboarding/tenant", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const createTeam = async (data: any) => {
  return await fetchWithAuth("/onboarding/team", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const inviteMembers = async (data: any) => {
  return await fetchWithAuth("/onboarding/invite", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const startTrial = async () => {
  return await fetchWithAuth("/onboarding/start-trial", {
    method: "POST",
  });
};

export const getOnboardingStatus = async () => {
  return await fetchWithAuth("/onboarding/status", {
    method: "GET",
  });
};
