/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { UseFormReturn } from "react-hook-form";

import Image from "next/image";
import backIcon from "@/public/assets/onboarding/back.png";
import StepIndicator from "./StepIndicator";
import SelectField from "@/components/ui/SelectField";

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
  const { handleSubmit } = form;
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
    <div className="w-[624px] bg-white rounded-2xl border border-gray-200 p-14 shadow-[0px_4px_250px_0px_rgba(0,0,0,0.1)]">
      <button
        onClick={onBack}
        className="mb-8 w-10 h-10 flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <Image src={backIcon} alt="Back" width={20} height={20} />
      </button>

      <form onSubmit={handleSubmit(onNext)} className="space-y-10">
        <div className="w-full text-center">
          <h1 className="text-[32px] font-medium text-gray-950 text-center">
            Invite Team Members to
            <br />
            Sell Together
          </h1>
        </div>

        <div className="w-lg h-[168px] space-y-3">
          {invites.map((invite, index) => (
            <div key={index} className="flex gap-3">
              <input
                type="email"
                placeholder="teammate@folk.app"
                className="w-[382px] h-12 px-3.5 py-3.5 border border-gray-200 rounded-lg text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                value={invite.email}
                onChange={(e) => {
                  const newInvites = [...invites];
                  newInvites[index].email = e.target.value;
                  setInvites(newInvites);
                }}
              />
              <SelectField
                className="w-[118px] h-12 py-3.5 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-500 bg-blue-50 relative flex items-center justify-between cursor-pointer"
                options={roleOptions}
                value={invite.role}
                onChange={(value) => {
                  const newInvites = [...invites];
                  newInvites[index].role = value;
                  setInvites(newInvites);
                }}
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center gap-6">
          <button type="submit" className="onboard-btn">
            Invite Members
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            I&lsquo;ll do this later
          </button>
          <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
        </div>
      </form>
    </div>
  );
};

export default InviteTeamPage;
