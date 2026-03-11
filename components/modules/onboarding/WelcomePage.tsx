/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { removeTeamId } from "@/lib/slice/onboardingSlice";
import Cookies from "js-cookie";
import Image from "next/image";
import logo from "@/public/assets/auth/brandLogo.png";
import { MdKeyboardBackspace } from "react-icons/md";
import pipelineIcon from "@/public/assets/onboarding/pipeline.png";
import chromeIcon from "@/public/assets/onboarding/chrome.png";
import enhanceIcon from "@/public/assets/onboarding/enhance.png";
import speedIcon from "@/public/assets/onboarding/speed.png";
import messageIcon from "@/public/assets/onboarding/Message.png";
import dashboardIcon from "@/public/assets/onboarding/dashboard.png";
import premiumIcon from "@/public/assets/onboarding/premium.png";
import StepIndicator from "./StepIndicator";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { clearSession } from "@/helpers/sessionHelper";

interface WelcomePageProps {
  startTrialAction: () => Promise<any>;
}

const features = [
  {
    icon: pipelineIcon,
    title: "Pipelines",
    description: "Manage your own custom workflow in folk",
  },
  {
    icon: chromeIcon,
    title: "Chrome extension",
    description: "Download folkX to add contacts from anywhere",
  },
  {
    icon: enhanceIcon,
    title: "Enrichment",
    description: "1-click enrichment to find missing information",
  },
  {
    icon: speedIcon,
    title: "Integrations",
    description: "+6000 tools to embed in your workflow",
  },
  {
    icon: messageIcon,
    title: "Email sequences",
    description: "Send ultra-personalized email sequences, at scale",
  },
  {
    icon: dashboardIcon,
    title: "Dashboards",
    description: "Measure your sales team efforts",
  },
  {
    icon: premiumIcon,
    title: "And more Premium features",
    description: "Deals, Roles & Permissions, migration service...",
  },
];

const WelcomePage = ({ startTrialAction }: WelcomePageProps) => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const router = useRouter();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const onStart = async () => {
    setIsLoading(true);
    try {
      const res = await startTrialAction();
      // console.log("Start trial response:", res);

      if (res?.statusCode === 401) {
        await clearSession();
        return;
      }

      if (res?.data?.success || res?.success) {
        // Set onboarding completion cookie for 30 days
        Cookies.set("onboarding_finished", "true", { expires: 30, path: "/" });
        
        dispatch(removeTeamId());
        setIsRedirecting(true);
        
        timeoutRef.current = setTimeout(() => {
          toast.success("Welcome aboard! Trial started.");
          router.push("/");     
        }, 1000);
        // We do NOT call setIsLoading(false) here to keep the button disabled
        return;
      } else {
        toast.error(res?.message || "Failed to start trial.");
        setIsLoading(false);
        setIsRedirecting(false);
      }
    } catch (error: any) {
      console.error("Start trial error:", error);
      toast.error(error.message || "Failed to start trial.");
      setIsLoading(false);
      setIsRedirecting(false);
    }
  };

  const onBack = () => {
    router.back();
  };

  return (
    <div className="flex flex-col md:flex-row justify-center gap-0 w-full max-w-[1200px] mx-auto px-0 md:px-6">
      <div className="w-full md:w-[462px] bg-white rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none md:border md:border-gray-200 border-none p-4 sm:p-8 md:p-14 md:shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)] shadow-none flex flex-col justify-between min-h-[410px] md:min-h-[600px]">
        <div>
          <button
            onClick={onBack}
            aria-label="Go back"
            className="mb-4 sm:mb-6 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <MdKeyboardBackspace size={24} className="text-gray-600" />
          </button>

          <div className="flex flex-col items-center text-center">
            <Image
              src={logo}
              alt="OfficeSync"
              width={145}
              height={52}
              className="w-28 sm:w-36 md:w-[145px] h-auto"
            />
            <div className="space-y-3 sm:space-y-4">
              <h1 className="text-2xl sm:text-3xl md:text-[32px] font-medium text-gray-950 leading-tight">
                Welcome
              </h1>
              <p className="text-sm sm:text-base text-gray-500 leading-relaxed text-center max-w-xs mx-auto">
                Get the best of folk during your 14-day free trial with access to all our Premium features.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 sm:space-y-6 mt-0">
          <button
            onClick={onStart}
            disabled={isLoading}
            className="w-full h-10 sm:h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
              {isRedirecting ? "Redirecting..." : isLoading ? "Starting..." : "Start Free Trial"}
          </button>
          <div className="flex justify-center">
            <StepIndicator currentStep={3} totalSteps={4} />
          </div>
        </div>
      </div>

      <div className="w-full md:w-[462px] bg-gray-50 rounded-b-2xl md:rounded-r-2xl md:rounded-bl-none border border-t-0 md:border-t md:border-l-0 border-gray-200 p-4 sm:p-8 md:p-14 overflow-y-auto max-h-[400px] md:max-h-none">
        <div className="space-y-0">
          {features.map((feature, index) => (
            <div
              key={index}
              className="border-b border-gray-300 py-3 sm:py-4 last:border-b-0"
            >
              <div className="flex items-start gap-2 sm:gap-3">
                <Image
                  src={feature.icon}
                  alt={feature.title}
                  width={24}
                  height={24}
                  className="shrink-0 pt-1 sm:pt-1.5 w-5 sm:w-6"
                  style={{ height: 'auto' }}
                />
                <div className="flex-1">
                  <h3 className="text-xs sm:text-sm font-medium text-gray-950 mb-0.5 sm:mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-gray-500 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
