/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { getAccessTokenFromCookies } from "./authServices";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_API;

export const setupTenant = async (data: any) => {
  const token = await getAccessTokenFromCookies();
  const res = await fetch(`${BASE_URL}/onboarding/tenant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return await res.json();
};

export const createTeam = async (data: any) => {
  const token = await getAccessTokenFromCookies();
  const res = await fetch(`${BASE_URL}/onboarding/team`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return await res.json();
};

export const inviteMembers = async (data: any) => {
  const token = await getAccessTokenFromCookies();
  const res = await fetch(`${BASE_URL}/onboarding/invite`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return await res.json();
};

export const startTrial = async () => {
  const token = await getAccessTokenFromCookies();
  const res = await fetch(`${BASE_URL}/onboarding/start-trial`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return await res.json();
};

export const getOnboardingStatus = async () => {
  const token = await getAccessTokenFromCookies();
  const res = await fetch(`${BASE_URL}/onboarding/status`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return await res.json();
};
