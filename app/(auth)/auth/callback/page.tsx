/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useAuthCallbackQuery } from "@/lib/api/authApi";
import { setUser } from "@/lib/slice/userSlice";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { RootState } from "@/lib/store";
import { setTokenInCookies } from "@/services/authServices";
import { clearAuthAction } from "@/lib/slice/authSlice";

const AuthCallbackPage = () => {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");
  const router = useRouter();
  const dispatch = useDispatch();
  const action = useSelector((state: RootState) => state.auth.action);
  
  // Refs for timer and unmount tracking
  const isProcessed = useRef(false);
  const isMountedRef = useRef(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { data, isLoading, isError, error } = useAuthCallbackQuery(
    { code: code || "", state: state || "" },
    { skip: !code || !state }
  );

  // Stabilize error messages
  const authErrorMessage = useMemo(() => {
    if (!isError) return null;
    return (error as any)?.data?.message || "Authentication failed. Please try again.";
  }, [isError, error]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Memoized callbacks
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

  const handleRedirect = useCallback((redirectTo: string | undefined | null) => {
    if (!isMountedRef.current) return;

    if (redirectTo && typeof redirectTo === 'string') {
      try {
        if (redirectTo.startsWith('http')) {
          const url = new URL(redirectTo);
          if (url.origin === window.location.origin) {
            navigateTo(url.pathname + url.search + url.hash);
          } else {
            navigateTo("/");
          }
        } else if (redirectTo.startsWith('/')) {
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
  }, [navigateTo]);

  // Handle provider-level errors (e.g., access denied)
  useEffect(() => {
    if (errorParam && isMountedRef.current && !isProcessed.current) {
      isProcessed.current = true;
      navigateTo(action === "signup" ? "/signup" : "/login");
    }
  }, [errorParam, action, navigateTo]);

  // Handle authentication callback
  useEffect(() => {
    if (isProcessed.current || !code || !state) return;

    const handleAuth = async () => {
      // Success Case
      if (data?.success) {
        isProcessed.current = true;
        const { accessToken, refreshToken, user, nextPageUrl, needsOnboarding } = data?.data || {};

        try {
          await setTokenInCookies(accessToken, refreshToken);
          if(needsOnboarding != true)
          {
             Cookies.set("onboarding_finished", "true", { expires: 30, path: "/" });
          }
          
          if (isMountedRef.current) {
            dispatch(setUser(user));
            dispatch(clearAuthAction());
            
            if (needsOnboarding) {
              showToast("Please complete your onboarding steps");
            } else {
              const successMessage = action === "login" 
                ? "Login successful!" 
                : action === "signup" 
                ? "Signup successful!" 
                : "Authentication successful!";
              
              showToast(successMessage);
            }
            
            handleRedirect(nextPageUrl);
          }
        } catch (err) {
          console.error("Error during auth success processing:", err);
          if (isMountedRef.current) {
            showToast("Failed to set up authentication. Please try again.", 'error');
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => {
              if (isMountedRef.current) {
                navigateTo(action === "signup" ? "/signup" : "/login");
              }
            }, 3000);
          }
        }
        return;
      }

      // Error Case
      if (isError && authErrorMessage) {
        isProcessed.current = true;
        console.error("Auth Callback Error:", authErrorMessage);
        showToast(authErrorMessage, 'error');
        
        // Wait for 3 seconds so the user can read the toast before redirecting
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            navigateTo(action === "signup" ? "/signup" : "/login");
          }
        }, 3000);
      }
    };

    handleAuth();
  }, [data, isError, authErrorMessage, code, state, dispatch, action, showToast, navigateTo, handleRedirect]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Authenticating...</p>
        </div>
      </div>
    );
  }

  return null;
};

export default AuthCallbackPage;