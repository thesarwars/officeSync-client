/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAcceptInviteMutation } from "@/lib/api/invitesApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const InviteAcceptPage = () => {
  const params = useParams();
  const token = params?.token as string;
  const router = useRouter();
  
  // Refs to prevent duplicate processing and track mount status
  const isProcessed = useRef(false);
  const isMountedRef = useRef(true);

  const [acceptInvite] = useAcceptInviteMutation();

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Memoized navigation callback
  const navigateTo = useCallback((path: string) => {
    if (isMountedRef.current) {
      router.push(path);
    }
  }, [router]);

  // Memoized toast callback
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    if (!isMountedRef.current) return;
    
    if (type === 'success') {
      toast.success(message);
    } else {
      toast.error(message);
    }
  }, []);

  // Handle invite acceptance
  useEffect(() => {
    // Prevent duplicate processing
    if (!token || isProcessed.current) return;

    const handleAcceptInvite = async () => {
      try {
        const response = await acceptInvite({ token }).unwrap();
        
        // Only proceed if component is still mounted
        if (!isMountedRef.current) return;
        
        if (response?.data?.authUrl) {
          showToast("Invitation accepted! Redirecting to login...");
          navigateTo(response.data.authUrl);   
        } else {
          showToast("Invalid response from server. Please try logging in manually.", 'error');
          navigateTo("/login");
        }
      } catch (err: any) {
        // Only show error and redirect if component is still mounted
        if (!isMountedRef.current) return;
        
        console.error("Invite Accept Error:", err);
        const errorMessage = err?.data?.message || "Failed to accept invitation. It may be invalid or expired.";
        showToast(errorMessage, 'error');
        navigateTo("/login");
      }
    };

    // Mark as processed BEFORE starting async operation to prevent race conditions
    isProcessed.current = true;
    handleAcceptInvite();
  }, [token, acceptInvite, navigateTo, showToast]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <LoadingSpinner />
        <p className="text-gray-600 font-medium">Processing your invitation...</p>
      </div>
    </div>
  );
};

export default InviteAcceptPage;
