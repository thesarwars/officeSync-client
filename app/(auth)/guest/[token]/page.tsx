/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useVerifyGuestTokenMutation } from "@/lib/api/guestAuthApi";
import { setUser } from "@/lib/slice/userSlice";
import { setTokenInCookies } from "@/services/authServices";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

/**
 * Guest magic-link landing (STORY-014). Mirrors the OAuth callback: verify the
 * token, store the session, then route into the guest dashboard.
 */
const GuestMagicLinkPage = () => {
  const params = useParams();
  const token = params?.token as string;
  const router = useRouter();
  const dispatch = useDispatch();

  const isProcessed = useRef(false);
  const isMountedRef = useRef(true);

  const [verifyGuestToken] = useVerifyGuestTokenMutation();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!token || isProcessed.current) return;
    isProcessed.current = true;

    const run = async () => {
      try {
        const response = await verifyGuestToken({ token }).unwrap();
        const { accessToken, refreshToken, user } = response?.data || {};
        if (!accessToken) throw new Error("No session returned");

        // Store the session BEFORE any authenticated request fires.
        await setTokenInCookies(accessToken, refreshToken);
        // Guests have no onboarding; let the proxy skip the onboarding checks.
        Cookies.set("onboarding_finished", "true", { expires: 30, path: "/" });

        if (!isMountedRef.current) return;
        dispatch(setUser(user));
        toast.success("Signed in");
        router.push("/");
      } catch (err: any) {
        if (!isMountedRef.current) return;
        const message =
          err?.data?.message || "This sign-in link is invalid or has expired.";
        toast.error(message);
        router.push("/guest");
      }
    };

    run();
  }, [token, verifyGuestToken, dispatch, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <LoadingSpinner />
        <p className="text-gray-600 font-medium">Signing you in…</p>
      </div>
    </div>
  );
};

export default GuestMagicLinkPage;
