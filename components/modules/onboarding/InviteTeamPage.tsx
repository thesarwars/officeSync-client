/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { UseFormReturn } from "react-hook-form";

import Image from "next/image";
import backIcon from "@/public/assets/onboarding/back.png";
import StepIndicator from "./StepIndicator";
import ReusableSelect from "@/components/ui/ReusableSelect";

interface InviteTeamPageProps {
  form: UseFormReturn<any>;
  onNext: (data: any) => void;
  onBack: () => void;
  onSkip: () => void;
  currentStep: number;
  totalSteps: number;
}

const InviteTeamPage: React.FC<InviteTeamPageProps> = ({
  form,
  onNext,
  onBack,
  onSkip,
  currentStep,
  totalSteps,
}) => {
  const { handleSubmit, control } = form;
  const [invites, setInvites] = useState([
    { email: "", role: "User" },
    { email: "", role: "User" },
    { email: "", role: "User" },
  ]);

  React.useEffect(() => {
    form.setValue("invites", invites);
  }, [invites, form]);

  const roleOptions = [
    { value: "User", label: "User" },
    { value: "Admin", label: "Admin" },
  ];

  return (
    <div className="w-full max-w-[624px] mx-auto px-0 sm:px-6">
      <div className="bg-white rounded-2xl md:border md:border-gray-200 border-none p-4  md:p-14 md:shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)] shadow-none">
        <button
          onClick={onBack}
          className="mb-6 sm:mb-8 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <Image src={backIcon} alt="Back" width={20} height={20} />
        </button>

        <form onSubmit={handleSubmit(onNext)} className="space-y-8 sm:space-y-10">
          <div className="w-full text-center">
            <h1 className="text-2xl sm:text-3xl md:text-[32px] font-medium text-gray-950 text-center">
              Invite Team Members to Sell Together
            </h1>
          </div>

          <div className="space-y-3 min-h-[150px] sm:min-h-[168px]">
            {invites.map((invite, index) => (
              <div key={index} className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <input
                  type="email"
                  placeholder="teammate@folk.app"
                  className="w-full sm:w-[382px] h-11 sm:h-12 px-3 sm:px-3.5 py-3 sm:py-3.5 border border-gray-200 rounded-lg text-xs sm:text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  value={invite.email}
                  onChange={(e) => {
                    const newInvites = [...invites];
                    newInvites[index].email = e.target.value;
                    setInvites(newInvites);
                  }}
                />
                <div className="w-full sm:w-[118px]">
                  <ReusableSelect
                    options={roleOptions}
                    control={control}
                    name={`invites.${index}.role`}
                    className="w-full sm:w-[118px]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-4 sm:gap-6">
            <button type="submit" className="onboard-btn">
              Invite Members
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="text-xs sm:text-sm text-gray-500 hover:text-gray-700"
            >
              I&lsquo;ll do this later
            </button>
            <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
          </div>
        </form>
      </div>
    </div>
  );
};

export default InviteTeamPage;
