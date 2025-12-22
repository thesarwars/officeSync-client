/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useAuthCallbackQuery } from "@/lib/api/authApi";
import { setUser } from "@/lib/slice/userSlice";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

import { RootState } from "@/lib/store";
import { setTokenInCookies } from "@/services/authServices";
import { clearAuthAction } from "@/lib/slice/authSlice";

const AuthCallbackPage = () => {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const router = useRouter();
  const dispatch = useDispatch();
  const action = useSelector((state: RootState) => state.auth.action);
  const isProcessed = useRef(false);

  const { data, isLoading, isError, error } = useAuthCallbackQuery(
    { code: code || "", state: state || "" },
    { skip: !code || !state }
  );


  // console.log("data", data);

  useEffect(() => {
    if (isProcessed.current) return;

    if (data && data.success) {
      // console.log("callback data", data);
      const { accessToken, refreshToken, user, needsOnboarding, nextPageUrl } =
        data.data;

      const setupAuth = async () => {
        try {
          await setTokenInCookies(accessToken, refreshToken);
          dispatch(setUser(user));
          isProcessed.current = true;

          if (needsOnboarding) {
            toast.success("Please complete your onboarding steps");
            router.push(nextPageUrl || "/onboarding");
          } else {
            // console.log("action", action);
            toast.success(
              action === "login" ? "Login successful!" : "Signup successful!"
            );
            dispatch(clearAuthAction());
            router.push("/");
          }
        } catch (err) {
          console.error("Error setting cookies:", err);
          isProcessed.current = true;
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
