/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import {
  companyInfoSchema,
  createTeamSchema,
  inviteTeamSchema,
} from "@/schemas/onboardinSchema";
import CompanyInfoPage from "@/components/modules/onboarding/CompanyInfoPage";
import InviteTeamPage from "@/components/modules/onboarding/InviteTeamPage";
import CreateTeamPage from "@/components/modules/onboarding/CreateTeamPage";
import WelcomePage from "@/components/modules/onboarding/WelcomePage";

type CompanyInfoData = z.infer<typeof companyInfoSchema>;
type InviteTeamData = z.infer<typeof inviteTeamSchema>;
type CreateTeamData = z.infer<typeof createTeamSchema>;

const OnBoarding = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<any>({});

  const companyForm = useForm<CompanyInfoData>({
    resolver: zodResolver(companyInfoSchema),
    mode: "onChange",
    defaultValues: {
      companyName: "",
      companyType: "",
      teamSize: "",
    },
  });

  const inviteForm = useForm<InviteTeamData>({
    resolver: zodResolver(inviteTeamSchema),
  });

  const teamForm = useForm<CreateTeamData>({
    resolver: zodResolver(createTeamSchema),
  });

  const handleNext = async (data?: any) => {
    if (data) {
      setFormData({ ...formData, ...data });
    }
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSkip = () => {
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <CompanyInfoPage
            form={companyForm}
            onNext={handleNext}
            currentStep={currentStep}
            totalSteps={4}
          />
        );
      case 1:
        return (
          <CreateTeamPage
            form={teamForm}
            onNext={handleNext}
            onBack={handleBack}
            onSkip={handleSkip}
            currentStep={currentStep}
            totalSteps={4}
          />
        );
      case 2:
        return (
          <InviteTeamPage
            form={inviteForm}
            onNext={handleNext}
            onBack={handleBack}
            onSkip={handleSkip}
            currentStep={currentStep}
            totalSteps={4}
          />
        );
      case 3:
        return <WelcomePage onStart={() => console.log("Start")} onBack={handleBack} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-white">
      {renderStep()}
    </div>
  );
};

export default OnBoarding;
