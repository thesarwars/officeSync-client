"use client";

import { useHandleOutlookCallbackMutation } from "@/lib/api/integrationApi";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/lib/store";
import { clearRedirectPath, setIsConnected } from "@/lib/slice/integrationRedirectSlice";

const OutlookCallbackPage = () => {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const router = useRouter();
  const dispatch = useDispatch();
  const redirectPath = useSelector((state: RootState) => state.integrationRedirect.redirectPath);
  
  // Refs to prevent duplicate processing and track mount status
  const isProcessed = useRef(false);
  const isMountedRef = useRef(true);

  const [handleCallback, { isLoading, isError, isSuccess }] = useHandleOutlookCallbackMutation();

  // Cleanup on unmount - defined first to ensure proper cleanup order
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Memoized navigation callback
  const navigateToPrevPath = useCallback(() => {
    if (isMountedRef.current) {
      router.push(redirectPath || "/inbox");
      dispatch(clearRedirectPath());
    }
  }, [router, redirectPath, dispatch]);

  // Handle Outlook callback
  useEffect(() => {
    // Prevent duplicate processing
    if (isProcessed.current || !code || !state) return;

    const processCallback = async () => {
      try {
        const response = await handleCallback({ code, state }).unwrap();
        
        // Only proceed if component is still mounted
        if (!isMountedRef.current) return;
        
        // console.log(response);
        const status = response?.data?.status || response?.status;
        
        if (status === "connected") {
          dispatch(setIsConnected(true));
          toast.success("Outlook Integration successful!");
          navigateToPrevPath();
        }
      } catch (err: unknown) {
        // Only show error and redirect if component is still mounted
        if (!isMountedRef.current) return;
        
        console.error("Outlook integration failed:", err);
        const errorMessage = (err as { data?: { message?: string } })?.data?.message || "Outlook integration failed. Please try again.";
        toast.error(errorMessage);
        navigateToPrevPath();
      }
    };

    // Mark as processed BEFORE starting async operation to prevent race conditions
    isProcessed.current = true;
    processCallback();
  }, [code, state, handleCallback, navigateToPrevPath, dispatch]);

  return (
    <div className="flex items-center justify-center min-h-[60vh] bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
      <div className="flex flex-col items-center gap-6 p-8 bg-white rounded-2xl shadow-sm border border-gray-100 max-w-sm w-full text-center">
        {isLoading ? (
          <>
            <div className="relative">
              <div className="absolute inset-0 bg-blue-100 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin relative" />
            </div>
            <div className="space-y-2">
              <p className="text-xl font-bold text-gray-900">Connecting Outlook</p>
              <p className="text-sm text-gray-500">Please wait while we finalize your integration...</p>
            </div>
          </>
        ) : isError ? (
          <>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-red-600" />
            </div>
            <div className="space-y-2">
              <p className="text-xl font-bold text-gray-900">Integration Failed</p>
              <p className="text-sm text-gray-500">Redirecting you back...</p>
            </div>
          </>
        ) : isSuccess ? (
          <>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-green-600" />
            </div>
            <div className="space-y-2">
              <p className="text-xl font-bold text-gray-900">Success!</p>
              <p className="text-sm text-gray-500">Outlook is now connected. Redirecting...</p>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600 font-medium tracking-tight">
              {!code || !state ? "Invalid callback parameters." : "Finalizing integration..."}
            </p>
            {(!code || !state) && (
              <button 
                onClick={navigateToPrevPath}
                className="text-blue-600 font-semibold hover:underline"
              >
                Go back
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OutlookCallbackPage;
