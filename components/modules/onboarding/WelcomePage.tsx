import React from "react";
import Image from "next/image";
import logo from "@/public/assets/auth/brandLogo.png";
import backIcon from "@/public/assets/onboarding/back.png";
import pipelineIcon from "@/public/assets/onboarding/pipeline.png";
import chromeIcon from "@/public/assets/onboarding/chrome.png";
import enhanceIcon from "@/public/assets/onboarding/enhance.png";
import speedIcon from "@/public/assets/onboarding/speed.png";
import messageIcon from "@/public/assets/onboarding/Message.png";
import dashboardIcon from "@/public/assets/onboarding/dashboard.png";
import premiumIcon from "@/public/assets/onboarding/premium.png";
import StepIndicator from "./StepIndicator";

interface WelcomePageProps {
  onStart: () => void;
  onBack: () => void;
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

const WelcomePage: React.FC<WelcomePageProps> = ({ onStart, onBack }) => {
  return (
    <div className="flex gap-0 max-w-[1200px] mx-auto">
      <div className="w-full md:w-[462px] bg-white rounded-l-2xl border border-gray-200 p-14 flex flex-col justify-between min-h-[600px]">
        <div>
          <button
            onClick={onBack}
            aria-label="Go back"
            className="mb-6 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <Image src={backIcon} alt="Back" width={20} height={20} />
          </button>

          <div className="flex flex-col items-center text-center">
            <Image src={logo} alt="OfficeSync" width={145} height={52} />
            <div className="space-y-4">
              <h1 className="text-[32px] font-medium text-gray-950 leading-tight">
                Welcome
              </h1>
              <p className="text-base text-gray-500 leading-relaxed text-center">
                Get the best of folk during your 14-day
                <br />
                free trial with access to all our Premium
                <br />
                features.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <button
            onClick={onStart}
            className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            Start Free Trial
          </button>
          <div className="flex justify-center">
            <StepIndicator currentStep={3} totalSteps={4} />
          </div>
        </div>
      </div>

      <div className="w-full md:w-[462px] bg-gray-50 rounded-r-2xl border border-l-0 border-gray-200 p-14 overflow-y-auto">
        <div className="space-y-0">
          {features.map((feature, index) => (
            <div
              key={index}
              className="border-b border-gray-300 py-4 last:border-b-0"
            >
              <div className="flex items-start gap-3 ">
                <Image
                  src={feature.icon}
                  alt={feature.title}
                  width={24}
                  height={24}
                  className="shrink-0 pt-1.5"
                />
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-950 mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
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
