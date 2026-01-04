/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAcceptInviteMutation } from "@/lib/api/invitesApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const InviteAcceptPage = () => {
  const params = useParams();
  const token = params?.token as string;
  const router = useRouter();
  const isProcessed = useRef(false);

  const [acceptInvite] = useAcceptInviteMutation();

  useEffect(() => {
    if (!token || isProcessed.current) return;

    const handleAcceptInvite = async () => {
      try {
        isProcessed.current = true;
        const response = await acceptInvite({ token }).unwrap();
        
       
        if (response?.data?.authUrl) {
          toast.success("Invitation accepted! Redirecting to login...");
          router.push(response.data.authUrl);   
        } else {
          toast.error("Invalid response from server. Please try logging in manually.");
          router.push("/login");
        }
      } catch (err: any) {
        console.error("Invite Accept Error:", err);
        const errorMessage = err?.data?.message || "Failed to accept invitation. It may be invalid or expired.";
        toast.error(errorMessage);
        router.push("/login");
      }
    };

    handleAcceptInvite();
  }, [token, acceptInvite, router]);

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
