"use client";

import { Mail, Loader2, ChevronRight } from "lucide-react";
import { useInitiateOutlookIntegrationMutation } from "@/lib/api/integrationApi";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { setRedirectPath } from "@/lib/slice/integrationRedirectSlice";
import { toast } from "sonner";

interface IntegrateOutlookUiProps {
  redirectPath: string;
}

const IntegrateOutlookUi = ({ redirectPath }: IntegrateOutlookUiProps) => {
  const [initiateIntegration, { isLoading: isInitiating }] = useInitiateOutlookIntegrationMutation();
  const router = useRouter();
  const dispatch = useDispatch();

  const handleConnect = async () => {
    try {
      dispatch(setRedirectPath(redirectPath));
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

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto px-4  text-center space-y-5 overflow-y-auto w-full">
      <div className="relative">
        <div className="absolute inset-0 bg-blue-100 rounded-full blur-2xl opacity-50 animate-pulse"></div>
        <div className="relative bg-white lg:p-4 p-3 rounded-2xl lg:rounded-3xl shadow-lg border border-blue-50">
          <Mail className="w-6 h-6 lg:w-8 lg:h-8 text-blue-600" />
        </div>
      </div>

      <div className="space-y-3 lg:space-y-4 px-2">
        <h1 className="text-2xl lg:text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
          Connect your Outlook
        </h1>
        <p className="text-lg lg:text-lg text-gray-600 leading-relaxed max-w-lg mx-auto">
          Sync your emails, calendars, and contacts seamlessly with OfficeSync. 
          Get started by connecting your Microsoft Outlook account.
        </p>
      </div>

      <button
        onClick={handleConnect}
        disabled={isInitiating}
        className="group relative inline-flex items-center justify-center px-6 py-3.5 lg:px-8 lg:py-4 text-lg lg:text-base font-bold text-white transition-all duration-200 bg-blue-600 rounded-xl lg:rounded-2xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-blue-200 active:scale-95"
      >
        {isInitiating ? (
          <>
            <Loader2 className="w-4 h-4 lg:w-5 lg:h-5 mr-2 lg:mr-3 animate-spin" />
            Connecting...
          </>
        ) : (
          <>
            Integrate Outlook 
            <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5 ml-2 lg:ml-3 transition-transform duration-200 transform group-hover:translate-x-1" />
          </>
        )}
      </button>

      <div className="pt-6 lg:pt-8 border-t border-gray-100 flex gap-4 lg:gap-8 justify-center w-full max-w-xs lg:max-w-none">
        <div className="flex flex-col items-center gap-0.5 lg:gap-1">
          <span className="text-xs lg:text-lg font-bold text-gray-900 uppercase tracking-tight">Encrypted</span>
          <span className="text-[10px] lg:text-xs text-gray-500 font-medium">End-to-end security</span>
        </div>
        <div className="flex flex-col items-center gap-0.5 lg:gap-1">
          <span className="text-xs lg:text-lg font-bold text-gray-900 uppercase tracking-tight">Seamless</span>
          <span className="text-[10px] lg:text-xs text-gray-500 font-medium">Auto-sync real-time</span>
        </div>
      </div>
    </div>
  );
};

export default IntegrateOutlookUi;
