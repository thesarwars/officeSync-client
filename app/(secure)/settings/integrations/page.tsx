/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Plus, CheckCircle2 } from "lucide-react";

// API Hooks
import {
  useGetUserIntegrationsQuery,
  useInitiateOutlookIntegrationMutation,
  useGetOutlookIntegrationStatusQuery,
  useDisconnectOutlookIntegrationMutation,
} from "@/lib/api/integrationApi";

// Redux
import { RootState } from "@/lib/store";
import { setIsConnected, setRedirectPath } from "@/lib/slice/integrationRedirectSlice";

// Components
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const IntegrationPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();

  const isConnected = useSelector((state: RootState) => state.integrationRedirect.isConnected);
  
  const [isDisconnectModalOpen, setIsDisconnectModalOpen] = useState(false);

  // Queries
  const { data: integrationsData, isLoading: isIntegrationsLoading } = useGetUserIntegrationsQuery(undefined);
  const { data: statusData, isLoading: isStatusLoading } = useGetOutlookIntegrationStatusQuery(
    { type: "ms_outlook" },
    { skip: isConnected }
  );

  // Mutations
  const [initiateIntegration, { isLoading: isInitiating }] = useInitiateOutlookIntegrationMutation();
  const [disconnectIntegration, { isLoading: isDisconnecting }] = useDisconnectOutlookIntegrationMutation();

  // Update Redux state when status is fetched
  useEffect(() => {
    if (statusData?.success) {
      dispatch(setIsConnected(!!statusData?.data?.connected));
    }
  }, [statusData, dispatch]);

  const handleConnect = async () => {
    try {
      dispatch(setRedirectPath(pathname));
      const response = await initiateIntegration({ type: "ms_outlook" }).unwrap();
      if (response?.data?.authUrl) {
        router.push(response?.data?.authUrl);
      }
    } catch (error: unknown) {
      console.error("Failed to initiate integration:", error);
      const errorMessage = (error as { data?: { message?: string } })?.data?.message || "Failed to initiate Outlook integration. Please try again.";
      toast.error(errorMessage);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectIntegration({ type: "ms_outlook" }).unwrap();
      // Since unwrap() only resolves on success (2xx), we can proceed directly
      dispatch(setIsConnected(false));
      toast.success("Microsoft Outlook disconnected successfully");
      setIsDisconnectModalOpen(false);
    } catch (error: unknown) {
      console.error("Failed to disconnect integration:", error);
      const errorMessage = (error as { data?: { message?: string } })?.data?.message || "Failed to disconnect Outlook integration.";
      toast.error(errorMessage);
    }
  };

  const isOutlookConnected = isConnected || (statusData?.data?.connected ?? false);

  if (isIntegrationsLoading || (isStatusLoading && !isConnected)) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 p-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-gray-900">Integrations</h1>
        <p className="text-sm text-gray-500">Manage your third-party service connections.</p>
      </div>

      {!isOutlookConnected ? (
        /* Card View for Connect */
        <div className="max-w-xl bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 relative shrink-0">
                <Image
                  src="/assets/Microsoft_logo_img.png"
                  alt="Microsoft Logo"
                  width={48}
                  height={48}
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <h3 className="text-lg font-semibold text-gray-900">Microsoft Outlook</h3>
                <span className="text-sm text-gray-500">outlook.live.com</span>
              </div>
            </div>
            <button
              onClick={handleConnect}
              disabled={isInitiating}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              {isInitiating ? <LoadingSpinner className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              Connect
            </button>
          </div>
          <p className="text-gray-600 text-sm">
            Sync your emails and calendar events from Outlook
          </p>
        </div>
      ) : (
        /* List View for Connected */
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse border-b border-gray-200">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Account</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Connected At</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {integrationsData?.data?.filter((i: any) => i.type === "ms_outlook").map((integ: any) => (
                  <tr key={integ.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 relative">
                          <Image
                            src="/assets/Microsoft_logo_img.png"
                            alt="Microsoft Outlook"
                            width={24}
                            height={24}
                            className="object-contain"
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900">Microsoft Outlook</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {integ.lastSyncAt ? new Date(integ.lastSyncAt).toLocaleString() : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-green-600">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-sm font-medium capitalize">{integ.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => setIsDisconnectModalOpen(true)}
                        className="text-sm font-medium text-red-600 hover:text-red-700 hover:underline"
                      >
                        Disconnect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Disconnect Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDisconnectModalOpen}
        onClose={() => setIsDisconnectModalOpen(false)}
        onConfirm={handleDisconnect}
        isLoading={isDisconnecting}
        title="Disconnect Microsoft Outlook"
        message="Are you sure you want to disconnect Microsoft Outlook? This action cannot be undone."
        confirmButtonName="Disconnect"
      />
    </div>
  );
};

export default IntegrationPage;