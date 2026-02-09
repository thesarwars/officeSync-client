"use client";

import { HiOutlineMail } from "react-icons/hi";
import { useGetOutlookIntegrationStatusQuery, useInitiateOutlookIntegrationMutation } from "@/lib/api/integrationApi";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { setRedirectPath } from "@/lib/slice/integrationRedirectSlice";

const SentItemsPage = () => {
  const { data: statusData, isLoading: isStatusLoading } = useGetOutlookIntegrationStatusQuery({ type: "ms_outlook" });
  const [initiateIntegration, { isLoading: isInitiating }] = useInitiateOutlookIntegrationMutation();
  const router = useRouter();
  const dispatch = useDispatch();

  const isConnected = statusData?.data?.connected;
  // console.log("statusData",statusData);

  const handleConnect = async () => {
    try {
      dispatch(setRedirectPath("/sentitems"));
      const response = await initiateIntegration({ type: "ms_outlook" }).unwrap();
   if(response?.data?.authUrl){
   router.push(response?.data?.authUrl);
   }
    } catch (error: unknown) {
      console.error("Failed to initiate integration:", error);
      const errorMessage = (error as { data?: { message?: string } })?.data?.message || "Failed to initiate Outlook integration. Please try again.";
      toast.error(errorMessage);
    }
  };

  if (isStatusLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto p-4 sm:p-6 text-center space-y-6 sm:space-y-8 overflow-y-auto">
        <div className="relative pt-4 sm:pt-0">
          <div className="absolute inset-0 bg-blue-100 rounded-full blur-2xl opacity-50 animate-pulse"></div>
          <div className="relative bg-white p-4  rounded-2xl sm:rounded-3xl shadow-sm border border-blue-50">
            <Mail className="w-10 h-10 sm:w-12 sm:h-12 text-blue-600" />
          </div>
        </div>

        <div className="space-y-3 sm:space-y-4 px-2">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
            Connect your Outlook
          </h1>
          <p className="text-sm sm:text-lg text-gray-600 leading-relaxed max-w-md mx-auto">
            Sync your emails, calendars, and contacts seamlessly with OfficeSync. 
            Get started by connecting your Microsoft Outlook account.
          </p>
        </div>

        <button
          onClick={handleConnect}
          disabled={isInitiating}
          className="group relative inline-flex items-center justify-center px-6 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-bold text-white transition-all duration-200 bg-blue-600 rounded-xl sm:rounded-2xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-blue-200 active:scale-95"
        >
          {isInitiating ? (
            <>
              <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              Integrate Outlook 
              <svg className="w-4 h-4 sm:w-5 sm:h-5 ml-2 sm:ml-3 transition-transform duration-200 transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </>
          )}
        </button>

        <div className="pt-6 sm:pt-8 border-t border-gray-100 flex gap-4 sm:gap-8 justify-center w-full max-w-xs sm:max-w-none">
          <div className="flex flex-col items-center gap-0.5 sm:gap-1">
            <span className="text-xs sm:text-sm font-bold text-gray-900 uppercase tracking-tight">Encrypted</span>
            <span className="text-[10px] sm:text-xs text-gray-500 font-medium">End-to-end security</span>
          </div>
          <div className="flex flex-col items-center gap-0.5 sm:gap-1">
            <span className="text-xs sm:text-sm font-bold text-gray-900 uppercase tracking-tight">Seamless</span>
            <span className="text-[10px] sm:text-xs text-gray-500 font-medium">Auto-sync real-time</span>
          </div>
        </div>
      </div>
    );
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
