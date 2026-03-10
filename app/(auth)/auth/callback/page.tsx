/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useAuthCallbackQuery } from "@/lib/api/authApi";
import { setUser } from "@/lib/slice/userSlice";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

import { RootState } from "@/lib/store";
import { setTokenInCookies } from "@/services/authServices";
import { clearAuthAction } from "@/lib/slice/authSlice";
import { useGetOnboardingStatusQuery } from "@/lib/api/onboardingApi";
import { getOnboardingRedirectPath } from "@/helpers/routeHelpers";

const AuthCallbackPage = () => {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");
  const router = useRouter();
  const dispatch = useDispatch();
  const action = useSelector((state: RootState) => state.auth.action);
  
  // Refs to prevent duplicate processing
  const isProcessed = useRef(false);
  const isOnboardingProcessed = useRef(false);
  const isMountedRef = useRef(true);
  
  const [tokensSet, setTokensSet] = useState(false);

  const { data, isLoading, isError, error } = useAuthCallbackQuery(
    { code: code || "", state: state || "" },
    { skip: !code || !state }
  );

  const { 
    data: onboardingData, 
    isLoading: isOnboardingLoading, 
    isError: isOnboardingError, 
    error: onboardingError 
  } = useGetOnboardingStatusQuery("", {
    skip: !tokensSet,
  });

  // console.log("onboardingData", onboardingData);

  // Stabilize error messages
  const authErrorMessage = useMemo(() => {
    if (!isError) return null;
    return (error as any)?.data?.message || "Authentication failed. Please try again.";
  }, [isError, error]);

  const onboardingErrorStatus = useMemo(() => {
    if (!isOnboardingError) return null;
    return (onboardingError as any)?.status;
  }, [isOnboardingError, onboardingError]);

  // Cleanup on unmount - defined first to ensure it runs last (cleanup order is reversed)
  useEffect(() => {
    isMountedRef.current = true; // Ensure it's set to true on mount
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Memoized callbacks to prevent recreating functions
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    if (!isMountedRef.current) return;
    
    if (type === 'success') {
      toast.success(message);
    } else {
      toast.error(message);
    }
  }, []);

  const navigateTo = useCallback((path: string) => {
    if (isMountedRef.current) {
      router.push(path);
    }
  }, [router]);

  // Handle provider-level errors (e.g., access denied)
  useEffect(() => {
    if (errorParam && isMountedRef.current && !isProcessed.current) {
      // console.error("Auth Provider Error:", errorParam, errorDescription);
      isProcessed.current = true;
      // showToast(errorDescription || "Access denied or authentication failed.", 'error');
      navigateTo(action === "signup" ? "/signup" : "/login");
    }
  }, [errorParam, errorDescription, action, showToast, navigateTo]);

  // Handle authentication callback
  useEffect(() => {
    // Prevent duplicate processing
    if (isProcessed.current || !code || !state) return;

    const handleAuthSuccess = async () => {
      if (!data?.success) return;

      const { accessToken, refreshToken, user } = data?.data;

      try {
        await setTokenInCookies(accessToken, refreshToken);
        
        if (isMountedRef.current) {
          dispatch(setUser(user));
          setTokensSet(true);
        }
      } catch (err) {
        console.error("Error setting cookies:", err);
        
        if (isMountedRef.current) {
          showToast("Failed to set up authentication. Please try again.", 'error');
          navigateTo(action === "signup" ? "/signup" : "/login");
        }
      }
    };

    const handleAuthError = () => {
      if (!isError || !authErrorMessage || !isMountedRef.current) return;
      
      console.error("Auth Callback Error:", authErrorMessage);
      showToast(authErrorMessage, 'error');
      navigateTo(action === "signup" ? "/signup" : "/login");
    };

    // Mark as processed BEFORE starting async operations to prevent race conditions
    if (data?.success) {
      isProcessed.current = true;
      handleAuthSuccess();
    } else if (isError && authErrorMessage) {
      isProcessed.current = true;
      handleAuthError();
    }
  }, [data, isError, authErrorMessage, code, state, dispatch, action, showToast, navigateTo]);

  // Handle onboarding redirection
  useEffect(() => {
    // Guard conditions
    if (!tokensSet || isOnboardingProcessed.current) return;

    // Handle 403 - Workspace context required
    if (isOnboardingError && onboardingErrorStatus === 403) {
      isOnboardingProcessed.current = true;
      showToast("Please set up your organization to continue");
      dispatch(clearAuthAction());
      navigateTo("/onboarding");
      return;
    }

    // Wait for data
    if (isOnboardingLoading || !onboardingData) return;

    const onboardingCompleted = onboardingData?.data?.completed;
    isOnboardingProcessed.current = true;

    if (onboardingCompleted) {
      const successMessage = action === "login" 
        ? "Login successful!" 
        : action === "signup" 
        ? "Signup successful!" 
        : "Authentication successful!";
      
      showToast(successMessage);
      dispatch(clearAuthAction());
      
      // Check if there's a redirectTo or nextPageUrl in the auth response data
      const redirectTo = data?.data?.nextPageUrl;
      
      if (redirectTo && typeof redirectTo === 'string') {
        try {
          // If it's an absolute URL, extract the path
          if (redirectTo.startsWith('http')) {
            const url = new URL(redirectTo);
            // Only redirect if it's the same origin to prevent open redirect vulnerabilities
            if (url.origin === window.location.origin) {
              navigateTo(url.pathname + url.search + url.hash);
            } else {
              navigateTo("/");
            }
          } else if (redirectTo.startsWith('/')) {
            // It's a relative path
            navigateTo(redirectTo);
          } else {
            navigateTo("/");
          }
        } catch {
          console.error("Invalid redirect URL:", redirectTo);
          navigateTo("/");
        }
      } else {
        navigateTo("/");
      }
    } else {
      const redirectPath = getOnboardingRedirectPath(onboardingData?.data);
      showToast("Please complete your onboarding steps");
      dispatch(clearAuthAction());
      navigateTo(redirectPath);
    }
  }, [
    tokensSet, 
    onboardingData, 
    isOnboardingLoading, 
    isOnboardingError, 
    onboardingErrorStatus, 
    action, 
    dispatch, 
    showToast, 
    navigateTo,
    data
  ]);

  // Loading state
  if (isLoading || (tokensSet && isOnboardingLoading)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">
            {tokensSet ? "Loading your workspace..." : "Authenticating..."}
          </p>
        </div>
      </div>
    );
  }

  return null;
};

export default AuthCallbackPage;