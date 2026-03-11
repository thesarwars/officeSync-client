"use client";

import React, { useEffect } from "react";

import { HiOutlineMail } from "react-icons/hi";
import { useGetOutlookIntegrationStatusQuery } from "@/lib/api/integrationApi";
import { Loader2 } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/lib/store";
import { setIsConnected } from "@/lib/slice/integrationRedirectSlice";
import IntegrateOutlookUi from "@/components/shared/IntegrateOutlookUi";

const SentItemsPage = () => {
  const dispatch = useDispatch();
  const isConnected = useSelector((state: RootState) => state.integrationRedirect.isConnected);
  const { data: statusData, isLoading: isStatusLoading } = useGetOutlookIntegrationStatusQuery(
    { type: "ms_outlook" },
    { skip: isConnected }
  );

  // Sync connection status with Redux
  useEffect(() => {
    if (statusData?.data?.connected !== undefined) {
      dispatch(setIsConnected(statusData.data.connected));
    }
  }, [statusData, dispatch]);

  if (!isConnected && isStatusLoading) {
    return (
      <div className="h-full min-h-[600px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isConnected && !isStatusLoading) {
    return <div className="h-full min-h-[600px] flex flex-col items-center justify-center"><IntegrateOutlookUi redirectPath="/sentitems" /></div>;
  }

  return (
    // Hidden on mobile (sidebar shows instead), visible on desktop
    <div className="hidden lg:flex flex-col h-full mx-auto">
      <div className="flex flex-1">
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center">
              <HiOutlineMail className="w-8 h-8 text-blue-500" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold text-gray-900">
                Welcome to your Sent Items
              </h1>
              <p className="text-gray-600 max-w-md">
                Your sent items is ready. Start managing your conversations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SentItemsPage;
