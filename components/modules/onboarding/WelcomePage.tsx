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
import {
  PENDING_CHECKOUT_COOKIE,
  parsePendingCheckout,
  pendingCheckoutPath,
} from "@/helpers/pendingCheckout";

interface WelcomePageProps {
  /**
   * Finishes onboarding: `POST /onboarding/start-trial`, which despite its path
   * provisions the workspace on the **Free** plan. The path is retained because the
   * client route, the proxy's onboarding gate and `getOnboardingRedirectPath` are all
   * keyed on it; there is no trial to start any more.
   */
  completeOnboarding: () => Promise<any>;
}

/**
 * What the workspace can do from the moment onboarding finishes.
 *
 * These replace a list that advertised another product entirely — "Manage your own
 * custom workflow in folk", "Download folkX to add contacts", "+6000 tools",
 * "Email sequences", "Deals, Roles & Permissions", all under the heading "And more
 * Premium features". None of it existed in OfficeSync, and framing it as premium
 * implied the trial that this step no longer starts.
 *
 * Deliberately no numbers. Seat, project and task caps live in `plans.limits` and are
 * editable from the back office at any time, so any figure hardcoded here would be a
 * second source of truth that silently goes stale. The plan chooser in Settings →
 * Billing renders the real caps straight from the API.
 */
const features = [
  {
    icon: pipelineIcon,
    title: "Projects",
    description: "Organize work into projects with your own statuses and labels",
  },
  {
    icon: dashboardIcon,
    title: "Tasks and Gantt",
    description: "Track tasks across list, grid and timeline views",
  },
  {
    icon: speedIcon,
    title: "Teams",
    description: "Group people into teams and assign work to them",
  },
  {
    icon: messageIcon,
    title: "Email",
    description: "Link Outlook conversations to the project or task they belong to",
  },
  {
    icon: enhanceIcon,
    title: "Chat",
    description: "Talk to your team in the same place the work lives",
  },
  {
    icon: chromeIcon,
    title: "Reminders",
    description: "Follow-up reminders so nothing waits on someone silently",
  },
  {
    icon: premiumIcon,
    title: "Room to grow",
    description: "Start on Free and upgrade whenever you need more",
  },
];

const WelcomePage = ({ completeOnboarding }: WelcomePageProps) => {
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
      const res = await completeOnboarding();

      if (res?.statusCode === 401) {
        await clearSession();
        return;
      }

      if (res?.data?.success || res?.success) {
        // Set onboarding completion cookie for 30 days
        Cookies.set("onboarding_finished", "true", { expires: 30, path: "/" });

        dispatch(removeTeamId());
        setIsRedirecting(true);

        // A visitor who came from the pricing page picked a paid plan before they had an
        // account. `AuthService.handleCallback` sends every new user to /onboarding and
        // discards their `redirectTo`, so this cookie — stamped by proxy.ts on the way in —
        // is the only thing that remembers. Resume it instead of dropping them on the
        // dashboard and making them find Billing themselves.
        const pending = parsePendingCheckout(Cookies.get(PENDING_CHECKOUT_COOKIE));

        timeoutRef.current = setTimeout(() => {
          if (pending) {
            router.push(pendingCheckoutPath(pending));
            return;
          }
          toast.success("You're all set. Your workspace is on the Free plan.");
          router.push("/");
        }, 1000);
        // We do NOT call setIsLoading(false) here to keep the button disabled
        return;
      } else {
        toast.error(res?.message || "Could not finish setting up your workspace.");
        setIsLoading(false);
        setIsRedirecting(false);
      }
    } catch (error: any) {
      console.error("Finish onboarding error:", error);
      toast.error(error.message || "Could not finish setting up your workspace.");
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
                Your workspace is ready. It starts on the Free plan — no card, no
                countdown. Upgrade whenever you outgrow it.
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
              {isRedirecting
                ? "Redirecting..."
                : isLoading
                  ? "Setting up..."
                  : "Go to my workspace"}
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
