/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useAuthCallbackQuery } from "@/lib/api/authApi";
import { setUser } from "@/lib/slice/userSlice";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
  const router = useRouter();
  const dispatch = useDispatch();
  const action = useSelector((state: RootState) => state.auth.action);
  const isProcessed = useRef(false);
  const isOnboardingProcessed = useRef(false);
  const [tokensSet, setTokensSet] = useState(false);

  const { data, isLoading, isError, error } = useAuthCallbackQuery(
    { code: code || "", state: state || "" },
    { skip: !code || !state }
  );

  // console.log("callback data", data);

  // Only fetch onboarding status AFTER tokens are successfully set
  const { 
    data: onboardingData, 
    isLoading: isOnboardingLoading, 
    isError: isOnboardingError, 
    error: onboardingError 
  } = useGetOnboardingStatusQuery("", {
    skip: !tokensSet,
  });

  // Handle authentication callback
  useEffect(() => {
    if (isProcessed.current) return;

    if (data && data.success) {
      // console.log("callback data", data);
      const { accessToken, refreshToken, user } = data.data;

      const setupAuth = async () => {
        try {
          await setTokenInCookies(accessToken, refreshToken);
          dispatch(setUser(user));
          isProcessed.current = true;
          // Signal that tokens are now set, triggering onboarding query
          setTokensSet(true);
        } catch (err) {
          console.error("Error setting cookies:", err);
          isProcessed.current = true;
          toast.error("Failed to set up authentication. Please try again.");
          router.push(action === "signup" ? "/signup" : "/login");
        }
      };

      setupAuth();
    } else if (isError) {
      isProcessed.current = true;
      const errorMessage =
        (error as any)?.data?.message ||
        "Authentication failed. Please try again.";
      toast.error(errorMessage);
      console.error("Auth Callback Error:", error);
      router.push(action === "signup" ? "/signup" : "/login");
    }
  }, [data, isError, router, dispatch, action, error]);

  // Handle onboarding redirection after tokens are set and onboarding data is fetched
  useEffect(() => {
    if (!tokensSet || isOnboardingProcessed.current) return;

    // Handle 403 Forbidden - Workspace context required (needs to create company)
    if (isOnboardingError) {
      const status = (onboardingError as any)?.status;
      if (status === 403) {
        isOnboardingProcessed.current = true;
        // console.log("Onboarding 403 - Redirecting to /onboarding");
        toast.success("Please set up your organization to continue");
        dispatch(clearAuthAction());
        router.push("/onboarding");
        return;
      }
    }

    if (isOnboardingLoading || !onboardingData) return;

    const onboardingCompleted = onboardingData?.data?.completed;
    
    // Mark as processed to prevent double execution
    isOnboardingProcessed.current = true;

    // Debug logging
    // console.log("Onboarding processing - action:", action);
    // console.log("Onboarding completed:", onboardingCompleted);
    // console.log("Onboarding data:", onboardingData);

    if (onboardingCompleted) {
      // Determine the correct message based on action state with fallback
      const successMessage = action === "login" 
        ? "Login successful!" 
        : action === "signup" 
        ? "Signup successful!" 
        : "Authentication successful!";
      
      toast.success(successMessage);
      dispatch(clearAuthAction());
      router.push("/");
    } else {
      // Onboarding is not complete - redirect to the correct step
      const redirectPath = getOnboardingRedirectPath(onboardingData.data);
      console.log("Redirecting to:", redirectPath);
      
      toast.success("Please complete your onboarding steps");
      dispatch(clearAuthAction());
      router.push(redirectPath);
    }
  }, [tokensSet, onboardingData, isOnboardingLoading, isOnboardingError, onboardingError, action, dispatch, router]);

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
